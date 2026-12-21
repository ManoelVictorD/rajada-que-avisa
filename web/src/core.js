// Rajada que Avisa - nucleo de regras (puro, testavel, sem DOM).
// O alerta regional diz que o vento pode chegar a 60 a 100 km/h; o
// que derruba toldo, placa e cobertura e a rajada no ponto. Este
// nucleo classifica a rajada medida contra o limiar da estrutura
// vigiada. Os limiares padrao sao valores de projeto, ajustaveis pelo
// dono, nao norma estrutural: quem tem calculo ou manual da estrutura
// usa o limiar critico proprio. Fontes e datas em dados.js.

// Limiares padrao por estrutura, em km/h: atencao (preparar),
// recolher (recolher objetos e fechar o que abre) e critico (sair da
// area e nao subir em cobertura nem andaime).
export const ESTRUTURAS = Object.freeze({
  "objeto-solto": Object.freeze({ rotulo: "Objeto solto, guarda-sol e varal", atencao: 35, recolher: 50, critico: 65 }),
  "toldo-e-placa": Object.freeze({ rotulo: "Toldo e placa", atencao: 40, recolher: 55, critico: 70 }),
  "equipamento-externo": Object.freeze({ rotulo: "Equipamento em área externa", atencao: 45, recolher: 65, critico: 85 }),
  "cobertura-leve": Object.freeze({ rotulo: "Cobertura leve e telhado", atencao: 50, recolher: 70, critico: 90 }),
  "andaime-e-tapume": Object.freeze({ rotulo: "Andaime e tapume", atencao: 55, recolher: 75, critico: 95 }),
  outro: Object.freeze({ rotulo: "Outra estrutura", atencao: 45, recolher: 65, critico: 85 }),
});

export const TIPOS_ESTRUTURA = Object.freeze(Object.keys(ESTRUTURAS));

export function rotuloEstrutura(tipo) {
  return (ESTRUTURAS[tipo] ?? ESTRUTURAS.outro).rotulo;
}

function numeroFinito(valor, padrao) {
  const n = typeof valor === "number" ? valor : Number(valor);
  return Number.isFinite(n) ? n : padrao;
}

export function normalizarKmh(kmh) {
  const n = numeroFinito(kmh, 0);
  if (n < 0) return 0;
  if (n > 300) return 300;
  return n;
}

/**
 * Limiares efetivos: padrao da estrutura, ou derivados de um limiar
 * critico proprio informado pelo dono (atencao 60%, recolher 80%).
 */
export function limiaresDe(tipo, limiarCritico) {
  const padrao = ESTRUTURAS[tipo] ?? ESTRUTURAS.outro;
  const critico = numeroFinito(limiarCritico, Number.NaN);
  if (!Number.isFinite(critico) || critico < 20 || critico > 200) {
    return { atencao: padrao.atencao, recolher: padrao.recolher, critico: padrao.critico, proprio: false };
  }
  return {
    atencao: Math.round(critico * 0.6),
    recolher: Math.round(critico * 0.8),
    critico,
    proprio: true,
  };
}

/**
 * Classifica a rajada atual para uma estrutura monitorada.
 * @param {{tipo?:string, rajadaKmh:number, leituraOk?:boolean,
 *          limiarCritico?:number}} entrada
 */
export function classificar(entrada) {
  const limiares = limiaresDe(entrada?.tipo, entrada?.limiarCritico);
  const rajada = normalizarKmh(entrada?.rajadaKmh);
  const margemAteCritico = Math.max(0, limiares.critico - rajada);
  if (entrada?.leituraOk === false) {
    return {
      estado: "sem-leitura",
      rotulo: "Sem leitura do anemômetro",
      acao: "Confira cabo, alimentação e o resistor de supervisão. Sem leitura não é vento calmo: trate a estrutura como exposta até a leitura voltar.",
      rajadaKmh: rajada,
      limiares,
      margemAteCritico: null,
      severidade: 2,
    };
  }
  if (rajada >= limiares.critico) {
    return {
      estado: "critico",
      rotulo: "Crítico: rajada no limiar da estrutura",
      acao: "Saia da área sob a estrutura, não suba em cobertura nem andaime e desligue o equipamento externo. Confira a fixação só quando o vento baixar.",
      rajadaKmh: rajada,
      limiares,
      margemAteCritico: 0,
      severidade: 3,
    };
  }
  if (rajada >= limiares.recolher) {
    return {
      estado: "recolher",
      rotulo: "Recolher agora",
      acao: "Recolha objetos soltos, feche toldo, guarda-sol e janelas e desligue o que estiver em área externa antes da próxima rajada.",
      rajadaKmh: rajada,
      limiares,
      margemAteCritico,
      severidade: 2,
    };
  }
  if (rajada >= limiares.atencao) {
    return {
      estado: "atencao",
      rotulo: "Atenção: vento subindo",
      acao: "Prepare a estrutura: confira amarrações, deixe o recolhimento pronto e acompanhe a rajada. O próximo limiar pede recolher.",
      rajadaKmh: rajada,
      limiares,
      margemAteCritico,
      severidade: 1,
    };
  }
  return {
    estado: "calmo",
    rotulo: "Calmo no ponto",
    acao: "Rajada abaixo do limiar de atenção desta estrutura. Mantenha a fixação conferida e o sensor livre de obstrução.",
    rajadaKmh: rajada,
    limiares,
    margemAteCritico,
    severidade: 0,
  };
}

const ORDEM_ESTADO = Object.freeze({ calmo: 0, atencao: 1, recolher: 2, critico: 3 });

/**
 * Histerese anti-oscilacao: subir de estado e imediato; descer exige
 * a rajada ficar margemKmh abaixo do limiar do estado atual, para o
 * alarme nao piscar na borda do limiar.
 */
export function estadoComHisterese(estadoAnterior, entrada, margemKmh = 5) {
  const atual = classificar(entrada);
  if (atual.estado === "sem-leitura" || !(estadoAnterior in ORDEM_ESTADO)) return atual;
  if (ORDEM_ESTADO[atual.estado] >= ORDEM_ESTADO[estadoAnterior]) return atual;
  const limiarDoAnterior = estadoAnterior === "critico"
    ? atual.limiares.critico
    : estadoAnterior === "recolher"
      ? atual.limiares.recolher
      : atual.limiares.atencao;
  const margem = Math.max(0, Math.min(30, numeroFinito(margemKmh, 5)));
  if (atual.rajadaKmh >= limiarDoAnterior - margem) {
    return { ...classificar({ ...entrada, rajadaKmh: limiarDoAnterior }), rajadaKmh: atual.rajadaKmh, margemAteCritico: atual.margemAteCritico, seguradoPorHisterese: true };
  }
  return atual;
}

export function formatarKmh(kmh) {
  const n = normalizarKmh(kmh);
  const texto = Number.isInteger(n) ? String(n) : n.toFixed(1).replace(".", ",");
  return `${texto} km/h`;
}

export function kmhParaMs(kmh) {
  return normalizarKmh(kmh) / 3.6;
}

export function msParaKmh(ms) {
  return normalizarKmh(numeroFinito(ms, 0) * 3.6);
}

/**
 * Anemometro de pulso: km/h = pulsos por segundo x fator de
 * calibracao. O fator e do sensor de cada um (ficha tecnica ou
 * calibracao na bancada); o padrao de 2,4 e ponto de partida
 * declarado, nao constante universal.
 */
export function pulsosParaKmh(pulsos, segundos, fatorKmhPorHz = 2.4) {
  const p = numeroFinito(pulsos, Number.NaN);
  const s = numeroFinito(segundos, Number.NaN);
  const f = numeroFinito(fatorKmhPorHz, Number.NaN);
  if (!Number.isFinite(p) || !Number.isFinite(s) || !Number.isFinite(f)) return null;
  if (p < 0 || s <= 0 || f <= 0 || f > 20) return null;
  return normalizarKmh((p / s) * f);
}

/**
 * Supervisao do reed por resistor de fim de linha, lida no ADC de 12
 * bits: banda baixa e contato fechado, banda media e contato aberto
 * (circuito integro), fora das bandas e curto ou cabo rompido. Os
 * limites sao os da ligacao documentada e se confirmam na bancada.
 * Sem pulso com circuito integro e vento calmo; fora de banda e
 * sem leitura, nunca calmo.
 */
export function bandaSupervisao(leituraAdc) {
  const l = numeroFinito(leituraAdc, Number.NaN);
  if (!Number.isFinite(l)) return "falha";
  const limitado = Math.max(0, Math.min(4095, l));
  if (limitado <= 300) return "falha";
  if (limitado <= 1500) return "fechado";
  if (limitado <= 3300) return "aberto";
  return "falha";
}

/** Maior media movel da janela (rajada de 3 segundos por padrao). */
export function mediaMaximaJanela(amostrasKmh, janelaSegundos = 3) {
  const lista = (Array.isArray(amostrasKmh) ? amostrasKmh : []).map(normalizarKmh);
  if (lista.length === 0) return 0;
  const janela = Math.max(1, Math.min(60, Math.trunc(numeroFinito(janelaSegundos, 3))));
  // So janelas cheias contam; serie mais curta que a janela usa a
  // serie inteira, para a ponta nao inflar a media.
  const largura = Math.min(janela, lista.length);
  let maior = 0;
  for (let i = 0; i + largura <= lista.length; i += 1) {
    const trecho = lista.slice(i, i + largura);
    const media = trecho.reduce((soma, v) => soma + v, 0) / largura;
    if (media > maior) maior = media;
  }
  return maior;
}

/** Resumo de uma tempestade a partir de amostras de 1 segundo. */
export function resumoTempestade(amostrasKmh, tipo, limiarCritico) {
  const lista = (Array.isArray(amostrasKmh) ? amostrasKmh : []).map(normalizarKmh);
  const limiares = limiaresDe(tipo, limiarCritico);
  const rajadaMaxima = lista.length ? Math.max(...lista) : 0;
  return {
    amostras: lista.length,
    rajadaMaxima,
    media3sMaxima: mediaMaximaJanela(lista, 3),
    segundosAcimaAtencao: lista.filter((v) => v >= limiares.atencao).length,
    segundosAcimaRecolher: lista.filter((v) => v >= limiares.recolher).length,
    segundosAcimaCritico: lista.filter((v) => v >= limiares.critico).length,
    estadoPico: classificar({ tipo, rajadaKmh: rajadaMaxima, limiarCritico }).estado,
    limiares,
  };
}

export function validarEstrutura(estrutura) {
  const erros = [];
  const nome = typeof estrutura?.nome === "string" ? estrutura.nome.trim() : "";
  if (nome.length < 2) erros.push("Dê um nome à estrutura (pelo menos 2 letras).");
  if (nome.length > 60) erros.push("Nome da estrutura com no máximo 60 caracteres.");
  if (!TIPOS_ESTRUTURA.includes(estrutura?.tipo)) erros.push("Escolha um tipo de estrutura válido.");
  const rajada = numeroFinito(estrutura?.rajadaKmh, Number.NaN);
  if (!Number.isFinite(rajada) || rajada < 0 || rajada > 300) {
    erros.push("Rajada entre 0 e 300 km/h.");
  }
  const critico = estrutura?.limiarCritico;
  if (critico !== undefined && critico !== null && critico !== "") {
    const c = numeroFinito(critico, Number.NaN);
    if (!Number.isFinite(c) || c < 20 || c > 200) {
      erros.push("Limiar crítico próprio entre 20 e 200 km/h, ou deixe vazio para usar o padrão.");
    }
  }
  return { ok: erros.length === 0, erros, nome };
}

export function resumirEstruturas(estruturas) {
  const lista = Array.isArray(estruturas) ? estruturas : [];
  const resumo = { total: lista.length, calmo: 0, atencao: 0, recolher: 0, critico: 0, semLeitura: 0, piorSeveridade: 0 };
  for (const estrutura of lista) {
    const c = classificar(estrutura);
    if (c.estado === "calmo") resumo.calmo += 1;
    else if (c.estado === "atencao") resumo.atencao += 1;
    else if (c.estado === "recolher") resumo.recolher += 1;
    else if (c.estado === "critico") resumo.critico += 1;
    else resumo.semLeitura += 1;
    resumo.piorSeveridade = Math.max(resumo.piorSeveridade, c.severidade);
  }
  return resumo;
}

export const ACOES_RESPOSTA = Object.freeze([
  "recolheu-objetos",
  "fechou-toldo-ou-janelas",
  "desligou-equipamento",
  "conferiu-fixacao",
]);

export function validarResposta(registro) {
  const erros = [];
  const acoes = Array.isArray(registro?.acoes) ? registro.acoes : [];
  if (acoes.length === 0) erros.push("Marque pelo menos uma ação feita na resposta à rajada.");
  for (const acao of acoes) {
    if (!ACOES_RESPOSTA.includes(acao)) erros.push(`Ação desconhecida: ${String(acao)}`);
  }
  if (!acoes.includes("conferiu-fixacao")) {
    erros.push("Conferir a fixação depois da rajada é obrigatório: parafuso e amarração afrouxam no tranco e a próxima rajada encontra a estrutura solta.");
  }
  const quando = new Date(registro?.quando ?? "");
  if (Number.isNaN(quando.getTime())) erros.push("Data e hora da resposta inválidas.");
  const pico = numeroFinito(registro?.rajadaPicoKmh, Number.NaN);
  if (!Number.isFinite(pico) || pico < 0 || pico > 300) erros.push("Rajada de pico entre 0 e 300 km/h.");
  return { ok: erros.length === 0, erros };
}

function escaparCsv(valor) {
  const texto = String(valor ?? "");
  if (/[",\n;]/.test(texto)) return `"${texto.replaceAll('"', '""')}"`;
  return texto;
}

export function respostasParaCsv(registros) {
  const linhas = ["quando;estrutura;tipo;acoes;rajada_pico_kmh"];
  for (const r of Array.isArray(registros) ? registros : []) {
    linhas.push([
      escaparCsv(r.quando),
      escaparCsv(r.estruturaNome),
      escaparCsv(rotuloEstrutura(r.tipo)),
      escaparCsv((r.acoes ?? []).join("+")),
      escaparCsv(normalizarKmh(r.rajadaPicoKmh)),
    ].join(";"));
  }
  return linhas.join("\n") + "\n";
}

export function gerarRelatorioTexto(estruturas, registros, geradoEmIso) {
  const resumo = resumirEstruturas(estruturas);
  const linhas = [
    "Rajada que Avisa - relatório das estruturas",
    `Gerado em: ${geradoEmIso}`,
    `Estruturas monitoradas: ${resumo.total} (calmo ${resumo.calmo}, atenção ${resumo.atencao}, recolher ${resumo.recolher}, crítico ${resumo.critico}, sem leitura ${resumo.semLeitura})`,
    "",
    "Estruturas:",
  ];
  for (const estrutura of Array.isArray(estruturas) ? estruturas : []) {
    const c = classificar(estrutura);
    linhas.push(`- ${estrutura.nome} (${rotuloEstrutura(estrutura.tipo)}): ${c.rotulo}; rajada de ${formatarKmh(c.rajadaKmh)}, limiar crítico de ${formatarKmh(c.limiares.critico)}. ${c.acao}`);
  }
  linhas.push("", `Respostas registradas: ${(registros ?? []).length}`);
  for (const r of registros ?? []) {
    linhas.push(`- ${r.quando} ${r.estruturaNome}: ${(r.acoes ?? []).join(", ")} (pico de ${formatarKmh(r.rajadaPicoKmh)})`);
  }
  linhas.push("", "Simulador sem hardware: os valores acima são os informados na tela, não medição em tempo real. Limiares padrão são valores de projeto ajustáveis, não norma estrutural.");
  return linhas.join("\n") + "\n";
}

/** Frescor: dado datado vence; vencido nao pode parecer atual. */
export function dadoVencido(validoAteIso, hojeIso) {
  const validade = Date.parse(`${validoAteIso}T23:59:59Z`);
  const hoje = Date.parse(hojeIso);
  if (!Number.isFinite(validade) || !Number.isFinite(hoje)) return true;
  return hoje > validade;
}
