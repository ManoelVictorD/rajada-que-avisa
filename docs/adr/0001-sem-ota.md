# ADR 0001: sem OTA

Contexto: ESP32 permite atualização pelo ar. Decisão: desligado.
Motivo: sem assinatura verificada com chave do dono e canal seguro,
OTA vira a maior superfície de ataque de um aparelho que só precisa
medir a rajada no ponto. Atualização por cabo, com o dono presente,
é proporcional ao risco. Revisitar se houver assinatura e rollback
provados em bancada.
