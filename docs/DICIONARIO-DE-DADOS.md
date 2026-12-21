# Dicionário de dados

Estrutura: nome (2 a 60 caracteres), tipo (objeto-solto,
toldo-e-placa, equipamento-externo, cobertura-leve,
andaime-e-tapume, outro), rajadaKmh (0 a 300), leituraOk (booleano),
limiarCritico opcional (20 a 200 km/h; vazio usa o padrão da
estrutura).

Resposta à rajada: quando (ISO 8601), estruturaNome, tipo, acoes
(recolheu-objetos, fechou-toldo-ou-janelas, desligou-equipamento,
conferiu-fixacao; conferiu-fixacao é obrigatório), rajadaPicoKmh
(0 a 300).

Estado derivado, nunca gravado como verdade: calmo, atencao,
recolher, critico e sem-leitura. Limiares padrão por estrutura em
km/h (atenção, recolher, crítico): objeto solto 35/50/65, toldo e
placa 40/55/70, equipamento externo 45/65/85, cobertura leve
50/70/90, andaime e tapume 55/75/95, outra 45/65/85. Limiar crítico
próprio deriva atenção em 60% e recolher em 80%. Limiar padrão é
valor de projeto ajustável, não norma estrutural.

Firmware: rajada em décimos de km/h na janela de 3 segundos, maior
rajada, alertas e reconhecimentos em NVS. Banda de supervisão do
ADC: até 300 falha, 301 a 1500 contato fechado, 1501 a 3300 contato
aberto, acima de 3300 falha.

Contexto datado em web/src/dados.js: alerta laranja do INMET de
19/12/2026 com validade até 31/01/2027 e leitura do alerta conferida
em 21/12/2026 com validade até 30/06/2027. Frescor reprova o CI ao
vencer.
