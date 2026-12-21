# Produto

Dor: o alerta laranja de tempestade cobre centenas de municípios,
mas a rajada que derruba o toldo, a placa e a cobertura é a da rua,
sem aviso local. Quem usa: morador de casa com cobertura, comércio
com toldo e placa, e quem guarda equipamento em área externa.

O aparelho mede a rajada no ponto com anemômetro de pulso e cruza
com o limiar da estrutura vigiada. Estados: calmo, atenção
(preparar), recolher (recolher objetos e fechar o que abre),
crítico (sair da área, não subir em cobertura nem andaime) e sem
leitura (cabo rompido ou curto, nunca calmo). Limiares padrão por
estrutura são valores de projeto ajustáveis, declarados como tal em
toda a interface: não são norma estrutural nem garantia. Quem tem
cálculo, manual ou laudo usa o limiar crítico próprio. Registro da
resposta à rajada exige conferir a fixação depois, porque parafuso
e amarração afrouxam no tranco.

Contexto datado: alerta laranja do INMET em 675 municípios em
19/12/2026, ventos de 60 a 100 km/h e granizo (INMET, 19/12/2026),
com fonte, validade e frescor que reprova o CI ao vencer. O projeto
não substitui o alerta oficial nem a Defesa Civil.

Diferente de projetos vizinhos do mesmo autor: aqui o objeto vigiado
é a estrutura contra o vento no ponto, com limiar por tipo de
estrutura e histerese anti-oscilação, não nível de água nem dias de
água parada.

## Produto, persona e métricas (ESP-01)

Jobs-to-be-done (JTBD): Quando a tempestade chega na minha rua,
quero saber se a rajada cruzou o limiar do meu toldo, para recolher
e fechar antes do tranco que arranca a estrutura.

Métrica North Star: Alertas de recolher e crítico com resposta
registrada e fixação conferida depois da rajada.

Métrica de guarda: Aviso nunca afirma medição que não houve: sem
leitura é estado declarado, e limiar padrão nunca é vendido como
norma estrutural.

Critério de aceite: fluxo principal funciona como documentado, com
estados de erro claros, acessível por teclado com foco visível e
movimento reduzido, e regressão coberta por teste automatizado no CI.
