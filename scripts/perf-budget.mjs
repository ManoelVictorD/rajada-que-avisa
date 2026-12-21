// Orcamento de performance: tamanho total servido da pagina.
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const raiz = new URL("../web/", import.meta.url).pathname;
let total = 0;
const detalhes = [];
function andar(dir) {
  for (const nome of readdirSync(dir, { withFileTypes: true })) {
    const caminho = join(dir, nome.name);
    // screenshots: dialogo de instalacao do PWA, nao sao carregados pela pagina
    if (nome.isDirectory()) { if (nome.name !== "tests" && nome.name !== "screenshots") andar(caminho); }
    else {
      const tamanho = statSync(caminho).size;
      total += tamanho;
      detalhes.push([caminho.replace(raiz, ""), tamanho]);
    }
  }
}
andar(raiz);
for (const [arquivo, tamanho] of detalhes.sort((a, b) => b[1] - a[1])) {
  console.log(`${arquivo}: ${tamanho} bytes`);
}
const orcamento = 120000;
console.log(`total servido: ${total} bytes (orcamento ${orcamento})`);
if (total > orcamento) { console.error("FALHA: acima do orcamento de performance"); process.exit(1); }
