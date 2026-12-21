# Performance: Rajada que Avisa

Orçamento medido, não promessa. O gate de tamanho e tempo do CI
reprova ao estourar, e o `lighthouserc.json` fixa os tetos de
laboratório: LCP até 2,5 s, CLS até 0,1, bloqueio total até 200 ms,
JavaScript inicial até 200 KB e CSS até 50 KB no resumo de recursos.
Os tetos são ratchet: baixam quando o projeto emagrece e nunca sobem
sem registro e medição.

## Campo e laboratório

Core Web Vitals de campo são medidos no próprio aparelho por
`observabilidade-ui.js`: LCP, CLS e INP ficam em
`window.__observabilidadeUi.vitais`, sem rede e sem dado pessoal.
Não há coleta remota porque não há servidor de telemetria nem
consentimento para isso; o laboratório do Lighthouse e o orçamento
do CI são a trava de regressão.

## INP e quadros longos

Quadro de animação acima de 50 ms é registrado com duração, tempo de
bloqueio e script causador, pela API Long Animation Frames onde o
navegador a oferece. Sem a API, a página degrada sem quebrar.
Otimização só depois de perfil medido: primeiro o quadro longo e o
script nomeado, depois a correção, nunca palpite.

## RAIL nas decisões de interação

Resposta a toque em até 100 ms, animação em quadros de 16 ms, trabalho
de fundo fatiado no tempo ocioso e carregamento dentro do orçamento
acima. Interação que passa disso entra como defeito de performance,
não como detalhe visual.

## CSS crítico, preload e cache

A folha de estilos é um arquivo pequeno do próprio projeto, servida
junto da página; separar CSS crítico duplicaria bytes sem ganho
medido neste tamanho. Não há fonte externa nem recurso de terceiro
para pré-carregar, então preload e prefetch ficam sem uso por
medição, não por esquecimento. Onde há service worker, o cache é
versionado pelo nome e a versão sobe a cada mudança do shell, que é
a invalidação declarada; onde não há, vale o cache do GitHub Pages.
Sem banco de dados próprio, índice de consulta quente e N+1 são
superfície inexistente. O teste de carga, onde existe, cobra p95 e
p99 além do erro.
