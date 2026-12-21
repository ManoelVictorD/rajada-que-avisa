# Firmware

ESP32 com PlatformIO e framework Arduino, sem biblioteca externa.
Núcleo puro em `firmware/src/rajada.h/.cpp` (limiares por estrutura,
classificação, histerese, pulsos para km/h, bandas de supervisão,
relógio com volta de 32 bits, token em tempo constante, validação
de endereço privado), testado com Unity no ambiente native.
`main.cpp` liga anemômetro, LEDs, buzzer, botão, NVS, watchdog e,
quando o dono configura `secrets.h`, página na rede local e webhook
privado.

Decisões:
- Sem `secrets.h`, modo offline. Nenhuma credencial padrão.
- OTA desligado: sem assinatura com chave do dono, atualizar por cabo
  é mais seguro para aparelho de quintal (ADR 0001).
- Anemômetro de pulso com resistor de supervisão de fim de linha no
  ADC: contato aberto e fechado são bandas íntegras; fora das bandas
  por mais de 2 segundos é sem leitura, nunca vento calmo. Sem
  pulso com circuito íntegro é calmaria de verdade.
- Rajada é a média de pulsos da janela de 3 segundos, em baldes de
  500 ms, cruzada com o limiar da estrutura com histerese de
  5 km/h para o alarme não piscar na borda.
- Estrutura, limiar crítico próprio e fator do anemômetro são
  configuráveis no `secrets.h` do dono (RAJADA_ESTRUTURA,
  RAJADA_CRITICO_DECIMOS, RAJADA_FATOR_DECIMOS_POR_HZ). O fator
  padrão de 2,4 km/h por pulso por segundo é ponto de partida
  declarado: conferir na ficha do sensor ou na bancada.
- Botão exige segurar quase um segundo para reconhecer o alerta e
  silenciar o buzzer por 30 minutos, sem apagar a maior rajada.
- Maior rajada, alertas e reconhecimentos persistidos em NVS.

## Práticas ESP-09 itemizadas (2026-12-21)

- Watchdog de tarefa de 30 segundos com pânico, alimentado no loop e
  durante a espera do Wi-Fi.
- Modo seguro sem rede: sem `secrets.h` ou sem Wi-Fi, LED, buzzer e
  botão seguem funcionando; sem leitura nunca vira calmo.
- Brownout e demais reinícios: motivo registrado no serial no boot
  (`esp_reset_reason`), maior rajada e contadores conservados na NVS.
- Heartbeat local: avaliação a cada 500 ms e `uptime_ms` no
  `/status` da rede local.
- Segredo fora do firmware: credenciais só no `secrets.h` do dono,
  sem credencial padrão; token comparado em tempo constante.
- MQTT, LWT, QoS e ACL de tópico: N/A sem broker. TLS e relógio
  sincronizado antes de validar certificado: N/A sem cliente TLS; o
  webhook só aceita endereço privado e recusa o resto.
- OTA: desligado por ADR até existir assinatura verificada com chave
  do dono, com A/B e rollback; atualizar por cabo até lá.
- Secure boot com raiz de confiança: elevação nomeada, decisão do
  dono do aparelho porque a queima de eFuse é irreversível; cada
  estágio verificando a assinatura do próximo é o desenho alvo.
- SBOM do firmware: coberto pelo SBOM SPDX da release do repositório,
  sem biblioteca externa no firmware.
