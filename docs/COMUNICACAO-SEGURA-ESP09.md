# Comunicação segura do aparelho em rajada-que-avisa

Registrado em 31/12/2026 sobre o HEAD base a65b8c6f8a3965d853353d48ee7270a23eadd825.
Referência: ETSI EN 303 645 V2.1.0, cláusula 5.5, provisões
5.5-1 a 5.5-8.

## Inventário de canais

Página local HTTP na rede do dono para estado, reconhecer e silenciar, com token comparado em tempo constante nas rotas que mudam estado. Webhook de saída só para endereço privado ou local validado, agora assinado com HMAC SHA-256 sobre o corpo e sem enviar o token. Wi-Fi do dono com senha guardada fora do repositório em secrets.h. Algoritmo atualizável por nova versão de firmware assinada, e parâmetro crítico nunca viaja legível no webhook.

## Critério conferido

Função por interface de rede que muda estado só após autenticação
nessa interface. Mudança de configuração relevante para a
segurança só com credencial do dono. Parâmetro crítico de
segurança não viaja legível em canal de saída. Criptografia de boa
prática corrente, sem ataque viável conhecido nas técnicas atuais,
com caminho de atualização pelo firmware assinado já existente.
