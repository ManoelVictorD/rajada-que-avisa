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

## Caixa-preta e caixa-branca em 31/12/2026

Referência: Google SRE Book, capítulo Monitoring Distributed
Systems. Sintoma caixa-preta deste produto: a página local do aparelho e o simulador mostrarem o estado da estrutura. Sinal
caixa-branca correspondente: a banda de supervisão do sensor, os baldes de pulso e o registro serial de falha. Chamado imediato só quando o
sintoma atinge quem usa ou quando a causa iminente está nomeada e
bem definida; detalhe interno sem sintoma vai para painel e
registro de investigação, sem chamado por cada variação interna.
Falha escondida por repetição automática conta como causa a
investigar no sinal interno, mesmo com a tela ainda respondendo.

## Quando chamar uma pessoa (ESP-20, 2027-01-01)

Vento não espera reunião, mas chamado sem critério vira sirene muda.
Chama-se uma pessoa quando o limiar de rajada deixa de avisar no ponto
medido ou avisa sem vento, quando há ação possível na hora (trocar o
sensor, reverter firmware, ajustar o limiar da estrutura) e quando o
dano aparece fora da tela, como toldo e placa expostos sem aviso.
Telemetria atrasada, captura visual divergente e bateria em queda
programada ficam em registro e painel até virarem sintoma.
