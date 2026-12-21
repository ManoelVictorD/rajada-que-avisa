# Ligação e bancada

| Peça | Pino |
|---|---|
| Anemômetro reed com supervisão (sinal) | GPIO 34 |
| Botão de reconhecimento | GPIO 26 (INPUT_PULLUP) |
| LED verde, amarelo, vermelho | GPIO 25, 33, 32 (resistor de 220 ohm) |
| Buzzer ativo | GPIO 14 |
| Alimentação | 5 V USB, caixa estanque, mastro firme acima da estrutura |

Supervisão do reed: o contato do anemômetro fecha para o terra
através de resistor de 1k e um resistor de fim de linha de 10k fica
em paralelo com o contato, com pull-up de 10k para 3,3 V no lado do
ESP32. Assim o ADC enxerga três bandas: contato fechado na banda
baixa, contato aberto na banda média e curto ou cabo rompido fora
das bandas. Os limites no código (300, 1500 e 3300 de 4095) são os
desta ligação e se confirmam na bancada com o seu cabo e os seus
resistores antes de confiar no alerta.

Calibração: o fator padrão é 2,4 km/h por pulso por segundo, ponto
de partida declarado. Confira na ficha do seu anemômetro ou compare
com uma referência em dia de vento e ajuste
RAJADA_FATOR_DECIMOS_POR_HZ no `secrets.h`. O simulador tem a mesma
calibração para treinar sem hardware.

Instalação: mastro ou suporte firme, copos livres de obstrução e
acima da estrutura vigiada, longe de parede que desvia o vento.
Nunca suba para instalar ou ajustar durante a tempestade.

Bancada (HIL) para quem montar: girar os copos com a mão deve subir
a rajada no serial e acender o amarelo ao cruzar a atenção;
desligar o cabo do sensor deve cair em sem leitura com LED vermelho
em poucos segundos, nunca em calmo; segurar o botão reconhece e
silencia; reiniciar deve manter a maior rajada gravada. Sem bancada
física no ambiente de construção: lógica provada em Unity e build
ESP32 provado local e no CI.
