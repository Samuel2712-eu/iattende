import express from 'express';
import fetch from 'node-fetch';
import bodyParser from 'body-parser';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

const PORT = process.env.PORT || 3000;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY; // set in .env
const SYSTEM_PROMPT = process.env.SYSTEM_PROMPT || "Você é o IAttende Plus, assistente de atendimento ao cliente profissional para pequenas empresas. Responda de forma curta, educada e objetiva. Sempre ofereça opções de menu e pergunte se o cliente deseja falar com um humano quando apropriado.";

if (!OPENAI_API_KEY) {
  console.warn('⚠️  OPENAI_API_KEY não definido. Configure no .env antes de rodar.');
}

const sessions = {};

app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

app.post('/webhook', async (req, res) => {
  try {
    const payload = req.body || {};
    const from = payload.from || payload.sender || payload.number || payload.phone;
    const text = (payload.text && (payload.text.body || payload.text)) || payload.message || payload.body || '';

    if (!from || !text) {
      return res.status(400).json({ ok: false, message: 'Payload inválido: faltando from ou text' });
    }

    console.log(`[webhook] mensagem de ${from}: ${text}`);

    const sessionId = from;
    if (!sessions[sessionId]) {
      sessions[sessionId] = { history: [], updatedAt: Date.now() };
    }
    sessions[sessionId].updatedAt = Date.now();
    sessions[sessionId].history.push({ role: 'user', content: text });
    if (sessions[sessionId].history.length > 10) sessions[sessionId].history.shift();

    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...sessions[sessionId].history
    ];

    const openaiResp = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: messages,
        max_tokens: 250,
        temperature: 0.2
      })
    });

    if (!openaiResp.ok) {
      const txt = await openaiResp.text();
      console.error('OpenAI error:', txt);
      return res.status(500).json({ ok: false, error: 'Erro na API OpenAI', details: txt });
    }

    const completion = await openaiResp.json();
    const reply = completion.choices?.[0]?.message?.content?.trim() || 'Desculpe, não entendi. Pode repetir?';

    sessions[sessionId].history.push({ role: 'assistant', content: reply });
    if (sessions[sessionId].history.length > 10) sessions[sessionId].history.shift();

    // Return structured response for testing. WhatsApp provider should POST to this endpoint and then use this reply to send the message.
    res.json({ ok: true, reply });

  } catch (err) {
    console.error('Webhook error', err);
    res.status(500).json({ ok: false, error: String(err) });
  }
});

setInterval(() => {
  const now = Date.now();
  for (const k of Object.keys(sessions)) {
    if (now - sessions[k].updatedAt > 1000 * 60 * 30) delete sessions[k];
  }
}, 1000 * 60 * 5);

app.listen(PORT, () => {
  console.log(`IAttende Plus webhook rodando na porta ${PORT}`);
});
