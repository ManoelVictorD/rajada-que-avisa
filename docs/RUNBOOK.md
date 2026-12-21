# Runbook de operação: Rajada que Avisa

Superfície operada: simulador web estático e firmware ESP32 local. Este runbook cobre a
demonstração pública e o caminho de recuperação. Dado local da
pessoa nunca é tocado pela recuperação.

## Sinais

- Workflow de uptime de hora em hora: falha abre issue de alerta e a
  issue só fecha com recuperação verificada, nunca por silêncio.
- CI do HEAD: lint, tipos, testes, orçamento de performance e
  conferência de links reprovam antes da publicação.
- Na interface, `window.__observabilidadeUi` guarda erros, quadros
  longos e Core Web Vitals do aparelho, sem enviar nada para fora.
- Painel de operação: aba Actions do repositório, issue de alerta do
  uptime e página de releases. Sem serviço pago de observabilidade,
  o custo de observabilidade é zero e declarado: GitHub Actions,
  GitHub Pages e o registro local da interface.

## Alerta por taxa de queima

Objetivo de disponibilidade da demonstração: 99% das verificações
horárias no mês, orçamento de erro de 1%. A taxa de queima é a taxa
de erro observada dividida pela permitida, em janelas múltiplas
(Google SRE Workbook, capítulo 5), calculada por `scripts/taxa-de-queima.mjs`:

| Queima | Janela longa | Janela curta | Ação |
|---|---|---|---|
| 6 ou mais | 24 h | 1 h | tratar como incidente e corrigir na mesma passada |
| 3 ou mais | 72 h | 6 h | abrir correção priorizada e acompanhar |
| 1 ou mais | 30 dias | 72 h | revisar o orçamento e a causa na rotação |

A janela longa prova o gasto relevante e a curta prova que ele
continua. Falha única do uptime já abre a issue; a queima decide a
urgência, não substitui o alerta.

## Recuperação

1. Confirmar a falha no workflow de uptime e no CI do HEAD.
2. Voltar para a release anterior conforme `docs/ROLLBACK.md`.
3. Conferir a demonstração no ar e o console silencioso.
4. Fechar a issue de alerta só depois da verificação.

## Postmortem sem culpa

Incidente fechado ganha registro curto: linha do tempo, impacto,
causa raiz, o que a detecção pegou e o que não pegou, e correção com
dono e prazo. Sem nome de culpado: o sistema é que falhou. O
registro entra no repositório, em `docs/`, e a lição vira critério
ou teste quando couber.

## Métricas por tipo de superfície

Serviço com pedidos usa RED: taxa, erros e duração por rota.
Recurso com fila ou aparelho usa USE: utilização, saturação e
erros. Superfície estática sem servidor declara isso e usa uptime,
CI e Core Web Vitals locais, sem inventar métrica de servidor.
Tracing distribuído é superfície inexistente sem serviço próprio
em rede; havendo serviço, o registro estruturado com identificador
de pedido é o primeiro passo e o tracing entra com ele.
