// Cobertura do nucleo com threshold ratchet medido (node:test).
// thresholds: linhas 99, branches 88, funcoes 99 (so sobem).
import { spawnSync } from "node:child_process";

const resultado = spawnSync(
  process.execPath,
  ["--experimental-test-coverage", "--test", "tests/core.test.mjs", "tests/fuzz.test.mjs"],
  { encoding: "utf8" },
);
process.stdout.write(resultado.stdout ?? "");
process.stderr.write(resultado.stderr ?? "");
if (resultado.status !== 0) process.exit(resultado.status ?? 1);

const saida = `${resultado.stdout}\n${resultado.stderr}`;
const linhaCore = saida.split("\n").find((l) => l.includes("core.js"));
if (!linhaCore) {
  console.error("FALHA: cobertura de core.js nao encontrada na saida");
  process.exit(1);
}
const numeros = [...linhaCore.matchAll(/(\d+(?:\.\d+)?)/g)].map((m) => Number(m[1]));
// Formato: arquivo | linhas% | branches% | funcoes%
const [linhas, branches, funcoes] = numeros.slice(-3);
console.log(`cobertura core.js: linhas ${linhas}% branches ${branches}% funcoes ${funcoes}%`);
const thresholds = { linhas: 99, branches: 88, funcoes: 99 };
const piso = thresholds;
if (linhas < piso.linhas || branches < piso.branches || funcoes < piso.funcoes) {
  console.error(`FALHA: cobertura abaixo do piso ${JSON.stringify(piso)}`);
  process.exit(1);
}
console.log("cobertura acima do piso (ratchet: so sobe)");
