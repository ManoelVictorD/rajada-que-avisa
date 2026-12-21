# Changelog

## 1.0.0 - 2026-12-21

- Nascimento do projeto: ESP32 com anemômetro de pulso e resistor de
  supervisão medindo a rajada no ponto, limiares por tipo de
  estrutura (atenção, recolher, crítico) com histerese, limiar
  crítico próprio opcional, LED, buzzer, botão de reconhecimento,
  maior rajada em NVS, página local com token e webhook só para
  endereço privado.
- Simulador completo sem hardware: cenários, biruta viva guiada pela
  rajada, estruturas monitoradas, registro da resposta com
  conferência de fixação obrigatória, histórico local, exportação
  CSV, JSON e texto, calibração de pulsos e da supervisão do cabo.
- Contexto datado do alerta laranja do INMET em 675 municípios
  (19/12/2026, ventos de 60 a 100 km/h), com fonte, validade e
  frescor que reprova o CI ao vencer.
