// Dados datados com fonte. Sem fingir tempo real: cada fato carrega
// fonte, data e validade. scripts/frescor-dados.py reprova o CI
// quando a validade vence, para o texto ser atualizado ou retirado.
export const CONTEXTO_INMET = Object.freeze({
  titulo: "Alerta laranja de tempestade em 675 municípios",
  fonte: "Instituto Nacional de Meteorologia (INMET), alerta de tempestade",
  dataPublicacao: "2026-12-19",
  validoAte: "2027-01-31",
  url: "https://alertas2.inmet.gov.br/",
  fatos: Object.freeze([
    "Em 19/12/2026 o INMET manteve alerta laranja de tempestade para 675 municípios de RS, SC, PR, MS e SP.",
    "A previsão do alerta era de chuva de 50 a 100 mm por dia, ventos de 60 a 100 km/h e queda de granizo.",
    "Os riscos citados no alerta incluíam alagamento, queda de árvore e falta de energia elétrica.",
    "O alerta cobre centenas de municípios de uma vez: a rajada que derruba o toldo da sua rua não aparece nele. É essa rajada no ponto que este projeto mede.",
  ]),
});

export const LEITURA_DO_ALERTA = Object.freeze({
  fonte: "INMET, escala de severidade dos alertas (amarelo, laranja e vermelho) e instruções do alerta de tempestade",
  dataConferencia: "2026-12-21",
  validoAte: "2027-06-30",
  url: "https://alertas2.inmet.gov.br/",
  texto:
    "No alerta laranja, a orientação oficial é não se abrigar debaixo de árvores, não estacionar perto de torres e placas e desligar aparelhos elétricos. Este projeto não substitui o alerta oficial nem a Defesa Civil: ele mede a rajada no seu ponto e avisa quando ela cruza o limiar da sua estrutura, para recolher e fechar antes do tranco.",
});

export const CENARIOS = Object.freeze([
  { id: "calmo", nome: "Tarde calma", tipo: "toldo-e-placa", rajadaKmh: 18, leituraOk: true },
  { id: "subindo", nome: "Vento subindo", tipo: "toldo-e-placa", rajadaKmh: 44, leituraOk: true },
  { id: "recolher", nome: "Hora de recolher", tipo: "toldo-e-placa", rajadaKmh: 58, leituraOk: true },
  { id: "critico", nome: "Rajada de 82 km/h", tipo: "toldo-e-placa", rajadaKmh: 82, leituraOk: true },
  { id: "sem-leitura", nome: "Sensor sem leitura", tipo: "toldo-e-placa", rajadaKmh: 30, leituraOk: false },
]);
