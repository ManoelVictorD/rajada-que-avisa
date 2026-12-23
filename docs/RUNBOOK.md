# Rajada que Avisa: do anemômetro ao alerta

Duas superfícies vivem neste repositório e falham de jeitos
diferentes: o simulador web, que qualquer pessoa abre no navegador, e
o aparelho ESP32 com anemômetro medindo a rajada no ponto da
estrutura. Alerta laranja de município não recolhe toldo; quem
recolhe é o limiar local cruzado na hora certa. O plantão separa
primeiro qual das duas superfícies está doente.

## Aparelho mudo ou gritando sem vento

Silêncio total com vento forte: verifique alimentação e fiação do
anemômetro conforme `docs/ligacao.md`, depois o log serial. O núcleo
em `firmware/src/rajada.cpp` avalia a janela de 3 segundos a cada
500 ms, com histerese de 5 km/h para não oscilar entre estados.
Alerta disparando em calmaria aponta para limiar desajustado para o
tipo de estrutura ou ruído elétrico no pulso do sensor; confira a
maior rajada guardada na NVS antes de trocar limiar, porque ela diz o
que o aparelho realmente mediu.

Sem leitura, o comportamento correto é alertar, nunca calar: falha
segura declarada em `docs/SLO.md`. Sem Wi-Fi, o alerta local continua
offline. Reconhecer e silenciar exigem token válido; recusa de token
não é defeito, é a trava funcionando.

## Simulador fora do ar ou divergindo do aparelho

O simulador é página estática servida pelo GitHub Pages via
`pages.yml`. Se ele mostra estado diferente do firmware para a mesma
rajada, o defeito é de paridade: rode `npm test`, que exercita o
núcleo compartilhado, e `pio test -e native` para os testes Unity do
firmware em host. Divergência entre os dois lados reprova a subida,
porque o simulador é a promessa do comportamento do aparelho.

## Subida de firmware e de página

Firmware: `pio run -e esp32dev` compila e
`pio run -e esp32dev -t upload` grava por cabo. A sequência de versão
é monotônica e persistida; imagem com sequência menor é recusada pelo
anti-rollback de `firmware/src/esp09_guard.h`, então "voltar o
firmware" significa gravar a imagem anterior aceita ou uma nova com
sequência maior corrigindo o defeito, nunca forçar downgrade. A NVS
preserva maior rajada e contadores entre gravações. Página: merge na
main e conferência visual do simulador nos três estados, atenção,
recolher e crítico.

## Saúde medida

No aparelho: watchdog de 30 segundos, avaliação contínua e alerta
local independente de rede. Na página: `uptime.yml` horário com
orçamento de erro de 1% ao mês. Frescor do contexto de alerta vencido
reprova o CI até a fonte ser atualizada ou o texto retirado.

## Rollback por superfície

Simulador: reverter o commit na main republica a versão anterior pelo
Pages. Aparelho: gravar por cabo a partir da tag anterior respeitando
a sequência anti-rollback, como detalha `docs/ROLLBACK.md`. Nenhum
dado sai do navegador ou do aparelho, logo não há migração envolvida
em nenhum dos dois caminhos.

## Quem chamar

Mantenedor: Manoel Victor Duarte. Relato de campo útil traz tipo de
estrutura, limiar configurado, maior rajada registrada e o que o
vento fez de verdade no local; sem isso, ajuste de limiar vira chute.
Questão de segurança do aparelho segue o canal privado do
`SECURITY.md`.
