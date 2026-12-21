// Taxa de queima do orçamento de erro (Google SRE Workbook, capítulo
// 5): queima = taxa de erro observada dividida pela taxa permitida.
// Uso: node scripts/taxa-de-queima.mjs <erros> <total> [orcamento]
// Exemplo: 3 erros em 720 verificações com orçamento de 1% queima 0,42.
const [erros, total, orcamento = 0.01] = process.argv.slice(2).map(Number);
if (!Number.isFinite(erros) || !Number.isFinite(total) || total <= 0 || orcamento <= 0) {
  console.error('uso: node scripts/taxa-de-queima.mjs <erros> <total> [orcamento]');
  process.exit(2);
}
const queima = erros / total / orcamento;
console.log(JSON.stringify({ erros, total, orcamento, taxaDeQueima: Number(queima.toFixed(2)) }));
if (queima >= 6) process.exit(1);
