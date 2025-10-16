# IAttende Plus - Node.js MVP

Projeto plug-and-play do IAttende Plus: webhook Node.js que recebe mensagens (ex.: de um provedor WhatsApp) e responde usando a API da OpenAI.

## Como usar (Replit / local)

1. Copie os arquivos para um repositório ou Replit.
2. Crie um arquivo `.env` baseado em `.env.example` e cole sua chave `OPENAI_API_KEY`.
3. Rode `npm install`.
4. Rode `npm start`.
5. Teste com um POST para `/webhook`:
   ```
   curl -X POST http://localhost:3000/webhook -H "Content-Type: application/json" -d '{"from":"+5511999999999","text":"Olá, quanto custa corte?"}'
   ```

## Deploy sugerido
- Replit, Render, Railway, or Heroku (procure por Node 18+).

## Integração com WhatsApp
- Para produção, configure um provedor de WhatsApp (Twilio, Z-API, UltraMsg, 360dialog) para enviar webhooks ao endpoint `/webhook`.
- O endpoint retorna JSON `{ reply: "mensagem gerada pela IA" }` que você deve usar para enviar a mensagem via API do provedor.

## Notas importantes
- Este é um MVP: para produção, considere adicionar persistência (Redis/Postgres), autenticação, fila de mensagens e monitoramento de custos da OpenAI.
