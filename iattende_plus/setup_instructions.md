# Instruções rápidas de setup

1. Baixe o projeto e descompacte.
2. Rode `npm install`.
3. Copie `.env.example` para `.env` e cole sua chave da OpenAI.
4. Rode `npm start`.

Teste local:
curl -X POST http://localhost:3000/webhook -H "Content-Type: application/json" -d '{"from":"+5511999999999","text":"Olá, quanto custa corte?"}'

Integração com WhatsApp:
- Configure seu provedor de WhatsApp (ex: Twilio) para enviar webhooks para /webhook.
- Ao receber o JSON com reply, envie via API do provedor a mensagem para o usuário.
