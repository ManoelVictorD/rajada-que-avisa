# Design: Rajada que Avisa

Identidade própria: **estação de sinalização do quintal**. Grafite de
céu de tempestade, areia de placa de sinalização, laranja de sinal e
uma biruta viva no mastro como elemento-assinatura: ela cai no vento
fraco e levanta até a horizontal conforme a rajada informada. Nada
de paleta de outro projeto do programa (nunca a paleta Armadaine) e
nada de modelo genérico: a estrutura é faixa superior de placa,
título grande à esquerda, sinal de estado em painel grafite à
direita e seções numeradas como placas 01 a 05, diferente da
caderneta do projeto irmão de IoT.

## Referências criativas (A140-A147) e decisão por elemento

Referências consultadas antes de codar, do conjunto obrigatório do
programa: Henry Desroches, Ines Cherif, Bruno Arizio, Luis Bizarro,
David Heckhoff, ITom, Naresh Khatri, Jay Perry, GSAP ScrollTrigger,
Lenis, Three.js, OGL e as skills oil-ui, superdesign-skill, ui-craft
e designtaste. Sem licença de código ou asset de terceiros: uso só
como referência visual de direção, nada copiado.

| Decisão | Referência | Como entrou |
|---|---|---|
| Identidade de sinalização com placa e número grande | sinalização viária e de aeródromo (biruta é o instrumento clássico de vento em pista) | adotado: faixa de placa, placas numeradas 01 a 05, biruta como assinatura |
| Tipografia forte e condensada no título | cartazes de sinalização e portfólios tipográficos das referências nomeadas | adaptado: Arial Black do sistema em caixa alta, sem fonte externa |
| Movimento que responde ao dado | GSAP ScrollTrigger e Lenis como direção de movimento suave | adaptado sem biblioteca: transição CSS da biruta e da régua guiadas pela rajada, com movimento reduzido respeitado |
| Cena 3D ou WebGL | Three.js e OGL | rejeitado: o simulador precisa abrir em celular fraco durante a tempestade; SVG leve entrega a biruta viva sem custo de GPU nem quebra sem WebGL |
| Grade de cards genérica com gradiente | anti-referência: padrão recolordido de painel gerado | rejeitado: painéis de placa com número, mastro grafite e régua de limiares no lugar de cards iguais |

## Stack e orçamento (A149)

HTML, CSS e JavaScript puros, escolha justificada: a página é um
simulador de um aparelho de quintal que precisa abrir rápido em
celular intermediário em rede móvel lenta, funcionar offline como
PWA e não depender de build. Alternativa moderna considerada
(Vite com GSAP): traria bundler e dependências para uma página que
hoje serve abaixo de 60 KB no total, sem ganho para o usuário.
Orçamento declarado e medido por scripts/perf-budget.mjs: total
servido até 120.000 bytes, JavaScript inicial muito abaixo de
200 KB gzip, CSS abaixo de 50 KB gzip, zero fonte externa, zero
imagem externa. Degrada sem JavaScript com o estado carregando
nomeado, sem WebGL por desenho, com movimento reduzido e economia
de dados (nada externo para baixar).

## Tokens (web/styles.css)

| Token | Valor | Uso |
|---|---|---|
| grafite | #27313b | placa, título, sinal |
| areia | #ece5d3 | fundo de placa |
| laranja de sinal | #b34a08 | recolher, sem leitura, acento |
| vermelho crítico | #a31621 | crítico |
| verde de sinal | #276b45 | calmo |
| amarelo | #8a6d00 | atenção |

Títulos em Arial Black do sistema, texto em Trebuchet MS e sistema,
números tabulares. Contraste WCAG AA conferido pelo axe nos 3
viewports. Cor nunca é o único sinal: estado tem rótulo em texto no
sinal, na régua e nas etiquetas.

## Componentes, estados e responsividade

- Sinal de estado em painel grafite com aria-live polite; estado
  carregando com aria-busy e data-estado carregando até o primeiro
  cálculo, com altura reservada para não deslocar o layout quando o
  estado real entra (provado no gate visual).
- Biruta viva em SVG: ângulo guiado pela rajada, transição suave,
  desligada com movimento reduzido. Visual vivo coerente com o
  dado, nunca cartaz estático tremendo.
- Régua de limiares com atenção, recolher e crítico marcados e
  margem até o crítico em texto.
- Estados completos: carregando, vazio (estruturas e histórico),
  erro (formulários com role alert e recuperação), sucesso
  (resposta registrada), desabilitado sem estruturas, hover, focus
  visível e active, além de calmo, atenção, recolher, crítico e
  sem leitura.
- Responsivo provado em desktop 1440x900, tablet 768x1024 e mobile
  390x844 sem overflow, com screenshot de cada tamanho olhado e
  baseline versionada em web/tests/visual-baselines/, mais a matriz
  de larguras 320, 390, 430, 768, 1024, 1280, 1440 e 1920 px e
  paisagens de celular e tablet no gate visual (rolagem até o fim,
  zero rolagem horizontal, alvo de toque de 44 px), com margens
  pareadas pelo contêiner único de 1120 px.

## Decisões

- Um sinal por tela: a biruta e o número da rajada dominam o topo.
- Sem imagem externa e sem fonte externa: zero requisição fora.
- CSP fechada via meta, sem frame-ancestors na meta (A39).
