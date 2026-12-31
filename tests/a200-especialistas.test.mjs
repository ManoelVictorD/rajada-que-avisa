import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { limiaresDe } from "../web/src/core.js";

// MC/DC: limiar proprio exige numero finito E faixa de 20 a 200.
test("MC/DC do limiar proprio da estrutura", () => {
  assert.equal(limiaresDe("toldo-e-placa", 90).proprio, true);
  assert.equal(limiaresDe("toldo-e-placa", 10).proprio, false);
  assert.equal(limiaresDe("toldo-e-placa", 500).proprio, false);
  assert.equal(limiaresDe("toldo-e-placa", Number.NaN).proprio, false);
});
test("webhook assina com HMAC e nao envia o token", () => {
  const main = readFileSync("firmware/src/main.cpp", "utf8");
  assert.ok(main.includes("X-Rajada-Signature"));
  assert.ok(main.includes("mbedtls_md_hmac"));
  assert.ok(!main.includes('addHeader("X-Rajada-Token"'));
  assert.ok(readFileSync("docs/COMUNICACAO-SEGURA-ESP09.md", "utf8").includes("5.5-1"));
  assert.ok(readFileSync("docs/CODIFICACAO-SEGURA.md", "utf8").includes("PW.5.1"));
  assert.ok(readFileSync("docs/SLO.md", "utf8").includes("Caixa-preta"));
});
