// Conferência de links relativos da documentação: link quebrado
// reprova. Links externos não são buscados aqui (rede no CI gera
// falso positivo); o alvo relativo precisa existir no repositório.
// Leitura por descritor único, sem checar o caminho antes de abrir.
import { closeSync, fstatSync, openSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const pular = new Set(['node_modules', '.git', 'coverage', 'dist', 'dist-electron']);
const arquivos = [];
(function andar(dir) {
  for (const entrada of readdirSync(dir, { withFileTypes: true })) {
    if (pular.has(entrada.name)) continue;
    const caminho = join(dir, entrada.name);
    if (entrada.isDirectory()) andar(caminho);
    else if (entrada.name.endsWith('.md')) arquivos.push(caminho);
  }
})('.');

function existe(destino) {
  let fd;
  try {
    fd = openSync(destino, 'r');
    const tipo = fstatSync(fd);
    return tipo.isFile() || tipo.isDirectory();
  } catch {
    // Caminho ilegivel ou inexistente conta como destino ausente e
    // vira erro de link nomeado logo abaixo, nunca link aprovado.
    return false;
  } finally {
    if (fd !== undefined) closeSync(fd);
  }
}

let erros = 0;
let conferidos = 0;
for (const arquivo of arquivos) {
  const texto = readFileSync(arquivo, 'utf8');
  for (const achado of texto.matchAll(/\]\(([^)\s]+)\)/g)) {
    const alvo = achado[1].replace(/^<|>$/g, '');
    if (/^(https?:|mailto:|#|data:)/.test(alvo)) continue;
    const semAncora = decodeURIComponent(alvo.split('#')[0]);
    if (!semAncora) continue;
    conferidos++;
    if (!existe(resolve(dirname(arquivo), semAncora))) {
      console.error(`link quebrado em ${arquivo}: ${alvo}`);
      erros++;
    }
  }
}
if (erros) process.exit(1);
console.log(`links relativos ok: ${conferidos} conferidos em ${arquivos.length} arquivos`);
