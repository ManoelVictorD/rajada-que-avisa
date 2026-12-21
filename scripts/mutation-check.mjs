// Mutacao dirigida do nucleo: cada mutante precisa ser morto pelos
// testes. Restaura o arquivo original sempre, mesmo em falha.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const caminho = new URL("../web/src/core.js", import.meta.url);
const original = readFileSync(caminho, "utf8");
const mutantes = [
  ["atencao do toldo 40 vira 45", "atencao: 40, recolher: 55, critico: 70", "atencao: 45, recolher: 55, critico: 70"],
  ["recolher do toldo 55 vira 60", "atencao: 40, recolher: 55, critico: 70", "atencao: 40, recolher: 60, critico: 70"],
  ["critico do toldo 70 vira 75", "atencao: 40, recolher: 55, critico: 70", "atencao: 40, recolher: 55, critico: 75"],
  ["critico estrito", "rajada >= limiares.critico", "rajada > limiares.critico"],
  ["sem leitura vira calmo", 'estado: "sem-leitura"', 'estado: "calmo"'],
  ["conferir fixacao deixa de ser obrigatorio", 'if (!acoes.includes("conferiu-fixacao"))', "if (false)"],
  ["banda de falha some", 'if (limitado <= 300) return "falha";', 'if (limitado <= 30) return "falha";'],
  ["histerese some", "if (atual.rajadaKmh >= limiarDoAnterior - margem)", "if (false)"],
];

let mortos = 0;
try {
  for (const [nome, de, para] of mutantes) {
    if (!original.includes(de)) {
      console.error(`mutante nao aplicavel (trecho sumiu): ${nome}`);
      process.exitCode = 1;
      continue;
    }
    writeFileSync(caminho, original.replace(de, para));
    try {
      execFileSync(process.execPath, ["--test", "tests/core.test.mjs"], { stdio: "pipe" });
      console.error(`MUTANTE SOBREVIVEU: ${nome}`);
      process.exitCode = 1;
    } catch {
      mortos += 1;
      console.log(`mutante morto: ${nome}`);
    } finally {
      writeFileSync(caminho, original);
    }
  }
} finally {
  writeFileSync(caminho, original);
}
console.log(`mutacao: ${mortos}/${mutantes.length} mortos (break: 100%)`);
if (mortos !== mutantes.length) process.exit(1);
