# SLO e operação

- Simulador: página estática; disponibilidade é a do GitHub Pages.
  Orçamento de tamanho servido cobrado no CI.
- Aparelho: avaliação a cada 500 ms na janela de rajada de 3 segundos, histerese de 5 km/h,
  watchdog de 30 segundos, alerta local sem depender de rede.
- Frescor: contexto do alerta com validade; vencido reprova o
  CI até atualizar a fonte ou retirar o texto.
- Falha segura: sem leitura alerta; sem Wi-Fi segue offline; sem
  token válido, reconhecer e silenciar recusam.

## Alerta por taxa de queima

Objetivo de disponibilidade da demonstração: 99% das verificações
horárias no mês, orçamento de erro de 1%. Queima de 6 ou mais em
janela longa de 24 h com janela curta de 1 h é incidente; 3 ou mais
em 72 h com 6 h é correção priorizada; 1 ou mais em 30 dias com 72 h
revisa o orçamento. Cálculo executável em `scripts/taxa-de-queima.mjs` e regra completa
em `docs/RUNBOOK.md`.
