import assert from "node:assert/strict";
import test from "node:test";
import { bandaSupervisao, classificar, pulsosParaKmh, resumirEstruturas, validarEstrutura } from "../web/src/core.js";

// Fuzz deterministico (semente fixa): 10000 entradas hostis.
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

test("fuzz: classificar nunca quebra e severidade e coerente", () => {
  const rand = rng(20261221);
  const estados = new Set(["calmo", "atencao", "recolher", "critico", "sem-leitura"]);
  const tipos = ["objeto-solto", "toldo-e-placa", "equipamento-externo", "cobertura-leve", "andaime-e-tapume", "outro", "lixo"];
  for (let i = 0; i < 10000; i += 1) {
    const c = classificar({
      tipo: tipos[Math.floor(rand() * tipos.length)],
      rajadaKmh: (rand() - 0.1) * 220,
      leituraOk: rand() > 0.1,
      limiarCritico: rand() > 0.5 ? 20 + rand() * 180 : undefined,
    });
    assert.ok(estados.has(c.estado));
    assert.ok(c.severidade >= 0 && c.severidade <= 3);
    assert.ok(Number.isFinite(c.rajadaKmh) && c.rajadaKmh >= 0 && c.rajadaKmh <= 300);
    assert.ok(c.limiares.atencao < c.limiares.recolher);
    assert.ok(c.limiares.recolher < c.limiares.critico);
  }
  // Monotonicidade: rajada maior nunca reduz a severidade.
  let anterior = -1;
  for (let kmh = 0; kmh <= 140; kmh += 2) {
    const c = classificar({ tipo: "toldo-e-placa", rajadaKmh: kmh });
    assert.ok(c.severidade >= anterior, `kmh ${kmh}`);
    anterior = c.severidade;
  }
});

test("fuzz: resumo soma o total, bandas e pulsos nao quebram", () => {
  const rand = rng(42);
  const estruturas = Array.from({ length: 500 }, (_, i) => ({
    nome: `Estrutura ${i}`, tipo: "toldo-e-placa",
    rajadaKmh: rand() * 140, leituraOk: rand() > 0.2,
  }));
  const r = resumirEstruturas(estruturas);
  assert.equal(r.calmo + r.atencao + r.recolher + r.critico + r.semLeitura, 500);
  for (const e of estruturas) assert.equal(typeof validarEstrutura(e).ok, "boolean");
  for (let i = 0; i < 2000; i += 1) {
    assert.ok(["falha", "fechado", "aberto"].includes(bandaSupervisao(rand() * 6000 - 500)));
    const kmh = pulsosParaKmh(rand() * 400, 1 + rand() * 9, 0.5 + rand() * 4);
    assert.ok(kmh === null || (kmh >= 0 && kmh <= 300));
  }
});
