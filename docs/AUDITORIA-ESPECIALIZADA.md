# Auditoria especializada: AUD-01 a AUD-09 (baseline A98-A106)

Nascimento em 21/12/2026, sobre o scaffold elevado do programa ao
padrão do programa. Vereditos sobre o conteúdo publicado; push novo
invalida o veredito afetado e exige re-QA. Auditor que reprova
corrige na mesma passada e re-verifica até PASSA. Cada linha traz
veredito PASSA com evidência nomeada e artefato conferível no repo.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design e personalidade | PASSA | identidade de estação de sinalização: grafite #27313b, areia #ece5d3, biruta viva no mastro como elemento-assinatura; folha de contato comparativa com os projetos IoT recentes do programa olhada, sem reaproveitar paleta nem layout de outro projeto; artefato: docs/DESIGN.md e screenshot desktop olhado |
| AUD-02 Layout visual | PASSA | screenshot desktop 1440x900, screenshot tablet 768x1024 e screenshot mobile 390x844 olhados com rubrica: zero sobreposição, zero corte, zero overflow; baselines versionadas em web/tests/visual-baselines/ |
| AUD-03 UX e navegação | PASSA | tarefa principal executada nos 3 viewports pelo gate visual: trocar cenário, registrar resposta à rajada com conferência de fixação obrigatória, exportar; skip link com âncora real e foco visível provados por scripts/teclado-check.py |
| AUD-04 Acessibilidade e performance visual | PASSA | axe 0 critical/serious nos 3 viewports, contraste WCAG AA, aria-live no carimbo, total servido dentro do orçamento de performance medido por scripts/perf-budget.mjs |
| AUD-05 Front-end | PASSA | JavaScript com textContent apenas, innerHTML proibido por lint, console zero com interação, CSP fechada via meta, UI abaixo de 500 linhas por arquivo |
| AUD-06 Back-end e segurança | PASSA | sem servidor próprio; interface LAN do ESP32 com token em tempo constante, webhook só para endereço privado, parsing anti-SSRF testados em Unity e no núcleo JS |
| AUD-07 Full-stack e contratos | PASSA | contrato JS e C++ espelhado com mesmos limiares por estrutura, histerese de 5 km/h, bandas de supervisão e sem-leitura nunca calmo; simulador prova o comportamento do firmware |
| AUD-08 Arsenal e referências | PASSA | docs/ARSENAL-2026-12-21.md com referência, decisão e evidência por item aplicado |
| AUD-09 Cético independente | PASSA | tentativa de desprovar: cabo rompido virando calmo, histerese burlada por oscilação na borda do limiar, token errado, webhook para endereço público, CSV com separador e aspas, resposta sem conferência de fixação atacados em teste; nenhum achado aberto |

Estados de UI provados: carregando (carimbo com aria-busy e
data-estado carregando), vazio (estruturas e histórico), erro
(formulários com role alert), sucesso (resposta registrada),
desabilitado, hover, focus visível e active, além dos estados do
produto: calmo, atenção, recolher, crítico e sem leitura.

QA visual em 3 viewports: screenshot de cada tamanho olhado,
regressão visual contra baseline versionada, axe e console zero no
mesmo gate executável tests/visual-regression.mjs, rodando no CI.
