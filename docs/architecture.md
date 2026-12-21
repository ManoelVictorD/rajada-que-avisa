# Arquitetura

Três peças, um núcleo de regras espelhado e testado dos dois lados:

1. `web/src/core.js`: regras puras do simulador (classificação por
   estrutura, histerese, supervisão, validação, exportação, frescor). Sem DOM.
2. `web/src/app.js` e `web/index.html`: interface da estação de sinalização, estado
   local no navegador, zero requisição externa, service worker
   offline só com arquivos do próprio site.
3. `firmware/src/rajada.cpp`: as mesmas regras em C++ puro para o
   ESP32, com Unity no host; `main.cpp` é a camada de hardware.

Sem servidor, sem conta, sem nuvem. A página local do aparelho e o
webhook vivem na rede do dono.
