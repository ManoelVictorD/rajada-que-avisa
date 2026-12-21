import assert from "node:assert/strict";
import test from "node:test";
import {
  ESTRUTURAS, bandaSupervisao, classificar, dadoVencido, estadoComHisterese,
  formatarKmh, gerarRelatorioTexto, kmhParaMs, limiaresDe, mediaMaximaJanela,
  msParaKmh, normalizarKmh, pulsosParaKmh, respostasParaCsv, resumirEstruturas,
  resumoTempestade, rotuloEstrutura, validarEstrutura, validarResposta,
} from "../web/src/core.js";
import { CENARIOS, CONTEXTO_INMET, LEITURA_DO_ALERTA } from "../web/src/dados.js";

test("limiares padrao por estrutura em ordem crescente", () => {
  assert.deepEqual({ ...ESTRUTURAS["toldo-e-placa"] }, {
    rotulo: "Toldo e placa", atencao: 40, recolher: 55, critico: 70,
  });
  for (const estrutura of Object.values(ESTRUTURAS)) {
    assert.ok(estrutura.atencao < estrutura.recolher);
    assert.ok(estrutura.recolher < estrutura.critico);
  }
});

test("calmo abaixo da atencao", () => {
  const c = classificar({ tipo: "toldo-e-placa", rajadaKmh: 39.9 });
  assert.equal(c.estado, "calmo"); assert.equal(c.severidade, 0);
  assert.ok(Math.abs(c.margemAteCritico - 30.1) < 1e-9);
});

test("atencao a partir do limiar exato", () => {
  assert.equal(classificar({ tipo: "toldo-e-placa", rajadaKmh: 40 }).estado, "atencao");
  assert.equal(classificar({ tipo: "toldo-e-placa", rajadaKmh: 54.9 }).estado, "atencao");
});

test("recolher a partir do limiar exato", () => {
  const c = classificar({ tipo: "toldo-e-placa", rajadaKmh: 55 });
  assert.equal(c.estado, "recolher"); assert.equal(c.severidade, 2);
  assert.match(c.acao, /Recolha objetos soltos/);
});

test("critico a partir do limiar exato e nao volta", () => {
  for (const kmh of [70, 82, 100, 140, 300]) {
    const c = classificar({ tipo: "toldo-e-placa", rajadaKmh: kmh });
    assert.equal(c.estado, "critico"); assert.equal(c.margemAteCritico, 0);
    assert.equal(c.severidade, 3);
  }
});

test("mesma rajada, estruturas diferentes, estados diferentes", () => {
  assert.equal(classificar({ tipo: "objeto-solto", rajadaKmh: 66 }).estado, "critico");
  assert.equal(classificar({ tipo: "andaime-e-tapume", rajadaKmh: 66 }).estado, "atencao");
  assert.equal(classificar({ tipo: "desconhecido", rajadaKmh: 10 }).limiares.critico, 85);
  assert.equal(rotuloEstrutura("cobertura-leve"), "Cobertura leve e telhado");
  assert.equal(rotuloEstrutura("desconhecido"), "Outra estrutura");
});

test("sem leitura vence qualquer rajada e nunca e calmo", () => {
  const c = classificar({ tipo: "toldo-e-placa", rajadaKmh: 0, leituraOk: false });
  assert.equal(c.estado, "sem-leitura"); assert.equal(c.margemAteCritico, null);
  assert.match(c.acao, /não é vento calmo/);
});

test("limiar critico proprio deriva atencao e recolher", () => {
  assert.deepEqual(limiaresDe("toldo-e-placa", 100), {
    atencao: 60, recolher: 80, critico: 100, proprio: true,
  });
  assert.equal(limiaresDe("toldo-e-placa", 10).proprio, false);
  assert.equal(limiaresDe("toldo-e-placa", "abc").critico, 70);
  assert.equal(classificar({ tipo: "toldo-e-placa", rajadaKmh: 85, limiarCritico: 100 }).estado, "recolher");
});

test("entradas hostis nao quebram nem inventam", () => {
  assert.equal(classificar(null).estado, "calmo");
  assert.equal(classificar({ tipo: "toldo-e-placa", rajadaKmh: "abc" }).rajadaKmh, 0);
  assert.equal(classificar({ rajadaKmh: -4 }).rajadaKmh, 0);
  assert.equal(normalizarKmh(Number.POSITIVE_INFINITY), 0);
  assert.equal(normalizarKmh(99999), 300);
});

test("histerese segura a descida na borda e solta abaixo da margem", () => {
  const entrada = { tipo: "toldo-e-placa", rajadaKmh: 52 };
  const segurado = estadoComHisterese("recolher", entrada);
  assert.equal(segurado.estado, "recolher");
  assert.equal(segurado.seguradoPorHisterese, true);
  assert.equal(segurado.rajadaKmh, 52);
  assert.equal(estadoComHisterese("recolher", { tipo: "toldo-e-placa", rajadaKmh: 49 }).estado, "atencao");
  assert.equal(estadoComHisterese("critico", { tipo: "toldo-e-placa", rajadaKmh: 66 }).estado, "critico");
  assert.equal(estadoComHisterese("atencao", { tipo: "toldo-e-placa", rajadaKmh: 36 }).estado, "atencao");
  assert.equal(estadoComHisterese("calmo", { tipo: "toldo-e-placa", rajadaKmh: 90 }).estado, "critico");
  assert.equal(estadoComHisterese("recolher", { tipo: "toldo-e-placa", rajadaKmh: 90 }).estado, "critico");
  assert.equal(estadoComHisterese("lixo", entrada).estado, "atencao");
  assert.equal(estadoComHisterese("critico", { tipo: "toldo-e-placa", rajadaKmh: 0, leituraOk: false }).estado, "sem-leitura");
});

test("formatar e converter unidades", () => {
  assert.equal(formatarKmh(58), "58 km/h");
  assert.equal(formatarKmh(58.25), "58,3 km/h");
  assert.equal(kmhParaMs(36), 10);
  assert.equal(msParaKmh(10), 36);
  assert.equal(msParaKmh("abc"), 0);
});

test("pulsos para km/h com fator de calibracao", () => {
  assert.ok(Math.abs(pulsosParaKmh(72, 3, 2.4) - 57.6) < 1e-9);
  assert.equal(pulsosParaKmh(0, 3), 0);
  assert.equal(pulsosParaKmh(10, 0), null);
  assert.equal(pulsosParaKmh(-1, 3), null);
  assert.equal(pulsosParaKmh(10, 3, 0), null);
  assert.equal(pulsosParaKmh(10, 3, 99), null);
  assert.equal(pulsosParaKmh("x", 3), null);
});

test("bandas de supervisao do reed", () => {
  assert.equal(bandaSupervisao(0), "falha");
  assert.equal(bandaSupervisao(300), "falha");
  assert.equal(bandaSupervisao(301), "fechado");
  assert.equal(bandaSupervisao(1500), "fechado");
  assert.equal(bandaSupervisao(1501), "aberto");
  assert.equal(bandaSupervisao(3300), "aberto");
  assert.equal(bandaSupervisao(3301), "falha");
  assert.equal(bandaSupervisao(4095), "falha");
  assert.equal(bandaSupervisao("x"), "falha");
});

test("media maxima de janela e resumo da tempestade", () => {
  assert.equal(mediaMaximaJanela([], 3), 0);
  assert.equal(mediaMaximaJanela([10, 20, 60, 60, 60, 10], 3), 60);
  assert.equal(mediaMaximaJanela([30, 60], 3), 45);
  const r = resumoTempestade([10, 45, 58, 82, 60, 30], "toldo-e-placa");
  assert.equal(r.amostras, 6);
  assert.equal(r.rajadaMaxima, 82);
  assert.equal(r.segundosAcimaAtencao, 4);
  assert.equal(r.segundosAcimaRecolher, 3);
  assert.equal(r.segundosAcimaCritico, 1);
  assert.equal(r.estadoPico, "critico");
  assert.equal(resumoTempestade(null, "toldo-e-placa").rajadaMaxima, 0);
});

test("validar estrutura", () => {
  assert.equal(validarEstrutura({ nome: "Toldo da loja", tipo: "toldo-e-placa", rajadaKmh: 58 }).ok, true);
  assert.equal(validarEstrutura({ nome: "x", tipo: "toldo-e-placa", rajadaKmh: 58 }).ok, false);
  assert.equal(validarEstrutura({ nome: "Toldo", tipo: "castelo", rajadaKmh: 58 }).ok, false);
  assert.equal(validarEstrutura({ nome: "Toldo", tipo: "toldo-e-placa", rajadaKmh: 400 }).ok, false);
  assert.equal(validarEstrutura({ nome: "Toldo", tipo: "toldo-e-placa", rajadaKmh: 58, limiarCritico: 10 }).ok, false);
  assert.equal(validarEstrutura({ nome: "Toldo", tipo: "toldo-e-placa", rajadaKmh: 58, limiarCritico: "" }).ok, true);
});

test("resumo conta estados e pior severidade", () => {
  const r = resumirEstruturas([
    { tipo: "toldo-e-placa", rajadaKmh: 10 },
    { tipo: "toldo-e-placa", rajadaKmh: 44 },
    { tipo: "toldo-e-placa", rajadaKmh: 82 },
    { tipo: "toldo-e-placa", rajadaKmh: 30, leituraOk: false },
  ]);
  assert.deepEqual(r, { total: 4, calmo: 1, atencao: 1, recolher: 0, critico: 1, semLeitura: 1, piorSeveridade: 3 });
  assert.equal(resumirEstruturas(null).total, 0);
});

test("resposta exige conferir a fixacao", () => {
  const base = { quando: "2026-12-21T10:00:00-03:00", rajadaPicoKmh: 82 };
  assert.equal(validarResposta({ ...base, acoes: ["recolheu-objetos", "conferiu-fixacao"] }).ok, true);
  const semConferir = validarResposta({ ...base, acoes: ["recolheu-objetos"] });
  assert.equal(semConferir.ok, false); assert.match(semConferir.erros.join(" "), /fixação/);
  assert.equal(validarResposta({ ...base, acoes: [] }).ok, false);
  assert.equal(validarResposta({ quando: "nunca", acoes: ["conferiu-fixacao"], rajadaPicoKmh: 10 }).ok, false);
  assert.equal(validarResposta({ ...base, acoes: ["rezou", "conferiu-fixacao"] }).ok, false);
  assert.equal(validarResposta({ ...base, acoes: ["conferiu-fixacao"], rajadaPicoKmh: 999 }).ok, false);
});

test("csv escapa separador e aspas", () => {
  const csv = respostasParaCsv([{ quando: "2026-12-21", estruturaNome: 'Toldo; "fundo"', tipo: "toldo-e-placa", acoes: ["recolheu-objetos", "conferiu-fixacao"], rajadaPicoKmh: 82 }]);
  assert.match(csv, /"Toldo; ""fundo"""/);
  assert.match(csv, /recolheu-objetos\+conferiu-fixacao/);
  assert.equal(respostasParaCsv(null).trim().split("\n").length, 1);
});

test("relatorio declara simulador e limiar sem fingir norma", () => {
  const txt = gerarRelatorioTexto(
    [{ nome: "Placa da fachada", tipo: "toldo-e-placa", rajadaKmh: 82 }],
    [{ quando: "2026-12-21T09:00:00-03:00", estruturaNome: "Toldo", tipo: "toldo-e-placa", acoes: ["conferiu-fixacao"], rajadaPicoKmh: 82 }],
    "2026-12-21T12:00:00-03:00");
  assert.match(txt, /Crítico/);
  assert.match(txt, /não medição em tempo real/);
  assert.match(txt, /não norma estrutural/);
});

test("frescor vence depois da validade", () => {
  assert.equal(dadoVencido("2027-01-31", "2027-01-31T12:00:00Z"), false);
  assert.equal(dadoVencido("2027-01-31", "2027-02-01T00:00:00Z"), true);
  assert.equal(dadoVencido("lixo", "2027-01-01"), true);
});

test("dados datados com fonte e cenario completo", () => {
  assert.equal(CONTEXTO_INMET.dataPublicacao, "2026-12-19");
  assert.match(CONTEXTO_INMET.fatos.join(" "), /675 municípios/);
  assert.match(CONTEXTO_INMET.fatos.join(" "), /60 a 100 km\/h/);
  assert.match(LEITURA_DO_ALERTA.texto, /Defesa Civil/);
  assert.equal(CENARIOS.length, 5);
  for (const c of CENARIOS) assert.ok(classificar(c).rotulo.length > 3);
});
