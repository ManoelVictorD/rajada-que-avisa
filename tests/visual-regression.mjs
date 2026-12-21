// Gate visual e de qualidade (QA nos 3 viewports): screenshot
// desktop, tablet e mobile com regressao visual contra baselines
// versionadas em web/tests/visual-baselines, console silencioso,
// axe sem violacao critica/seria, zero overflow e estados da UI
// exercitados de verdade: carregando (skeleton do sinal com
// aria-busy, sem layout shift), vazio com proxima acao e erro com
// recuperacao. Comando: npm run screenshot (ou npm run quality).
import { createServer } from "node:http";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright-core";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";

const raiz = new URL("../web/", import.meta.url).pathname;
const capturas = process.env.RAJADA_CAPTURAS || mkdtempSync(join(tmpdir(), "rajada-visual-"));
const atualizar = process.env.RAJADA_ATUALIZAR_BASELINES === "1";
mkdirSync(capturas, { recursive: true });

// Estado carregando no HTML inicial: sinal skeleton nomeado
// data-estado="carregando", role status e aria-busy ate o render.
const htmlInicial = readFileSync(join(raiz, "index.html"), "utf8");
let falhas = 0;
function ok(condicao, rotulo) {
  if (!condicao) { console.error(`FALHA ${rotulo}`); falhas++; }
  return condicao;
}
ok(htmlInicial.includes('data-estado="carregando"') && htmlInicial.includes('aria-busy="true"'),
  "carregando: skeleton inicial com aria-busy no index.html");

const tipos = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".txt": "text/plain" };
const servidor = createServer((req, res) => {
  const caminho = normalize(join(raiz, req.url === "/" ? "index.html" : decodeURIComponent(req.url.split("?")[0])));
  if (!caminho.startsWith(raiz) || !existsSync(caminho)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { "content-type": tipos[extname(caminho)] || "application/octet-stream" });
  res.end(readFileSync(caminho));
});
await new Promise((resolve) => servidor.listen(0, "127.0.0.1", resolve));
const url = `http://127.0.0.1:${servidor.address().port}/`;

const opcoes = { args: ["--no-sandbox"] };
if (process.env.CHROMIUM_PATH) opcoes.executablePath = process.env.CHROMIUM_PATH;
else opcoes.channel = "chrome";
const navegador = await chromium.launch(opcoes);

const viewports = [
  ["desktop", 1440, 900],
  ["tablet", 768, 1024],
  ["mobile", 390, 844],
];
const axeFonte = readFileSync(new URL("../node_modules/axe-core/axe.min.js", import.meta.url), "utf8");

for (const [nome, largura, altura] of viewports) {
  // Carregando de verdade: com o script bloqueado, a pagina fica no
  // estado carregando; mede a caixa do sinal para provar que o
  // espaco reservado evita layout shift quando o estado real entra.
  const paginaCarregando = await navegador.newPage({ viewport: { width: largura, height: altura } });
  await paginaCarregando.route("**/src/app.js", (rota) => rota.abort());
  await paginaCarregando.goto(url, { waitUntil: "load" });
  const carregando = await paginaCarregando.evaluate(() => {
    const el = document.getElementById("carimbo");
    const caixa = el.getBoundingClientRect();
    return { estado: el.dataset.estado, busy: el.getAttribute("aria-busy"), altura: caixa.height, texto: el.textContent };
  });
  ok(carregando.estado === "carregando" && carregando.busy === "true" && /carregando/i.test(carregando.texto),
    `${nome}: estado carregando visivel com aria-busy (${JSON.stringify(carregando)})`);
  await paginaCarregando.close();

  const pagina = await navegador.newPage({ viewport: { width: largura, height: altura } });
  const mensagens = [];
  pagina.on("console", (m) => mensagens.push(`${m.type()}: ${m.text()}`));
  pagina.on("pageerror", (e) => mensagens.push(`pageerror: ${e.message}`));
  await pagina.goto(url, { waitUntil: "networkidle" });

  const pronto = await pagina.evaluate(() => {
    const el = document.getElementById("carimbo");
    return { estado: el.dataset.estado, busy: el.getAttribute("aria-busy"), altura: el.getBoundingClientRect().height };
  });
  ok(pronto.estado !== "carregando" && pronto.busy === "false",
    `${nome}: carregando terminou (data-estado=${pronto.estado}, aria-busy=${pronto.busy})`);
  ok(Math.abs(pronto.altura - carregando.altura) <= 2,
    `${nome}: carregando sem layout shift (altura ${carregando.altura}px para ${pronto.altura}px)`);

  // Estado vazio inicial do historico, com proxima acao no texto.
  ok(await pagina.isVisible("#vazio-resp"), `${nome}: vazio do historico visivel no inicio`);

  // Interacao real: cenario critico, registrar resposta sem conferir
  // a fixacao (erro esperado na tela, nao no console) e depois com.
  await pagina.click('[data-cenario="critico"]');
  const estado = await pagina.textContent("#estado");
  if (!estado.includes("Crítico")) { console.error(`FALHA ${nome}: cenario critico nao refletiu (${estado})`); falhas++; }
  await pagina.click('#form-resposta button[type="submit"]');
  const erroVisivel = await pagina.isVisible("#erro-resp");
  const erroTexto = await pagina.textContent("#erro-resp");
  ok(erroVisivel && /fixação/i.test(erroTexto), `${nome}: erro de conferir fixacao apareceu com recuperacao (${erroTexto})`);
  await pagina.check('input[name="acao-resp"][value="conferiu-fixacao"]');
  await pagina.click('#form-resposta button[type="submit"]');
  const sucesso = await pagina.isVisible("#sucesso-resp");
  if (!sucesso) { console.error(`FALHA ${nome}: sucesso de resposta nao apareceu`); falhas++; }

  const overflow = await pagina.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (overflow > 0) { console.error(`FALHA ${nome}: overflow horizontal de ${overflow}px`); falhas++; }

  await pagina.evaluate(axeFonte);
  const axe = await pagina.evaluate(async () => {
    const r = await window.axe.run(document, { resultTypes: ["violations"] });
    return r.violations.filter((v) => ["critical", "serious"].includes(v.impact)).map((v) => `${v.id} (${v.impact})`);
  });
  if (axe.length) { console.error(`FALHA ${nome}: axe ${axe.join(", ")}`); falhas++; }

  if (mensagens.length) { console.error(`FALHA ${nome}: console nao silencioso: ${mensagens.join(" | ")}`); falhas++; }

  // Screenshot do viewport contra a baseline versionada (tolerancia
  // de rasterizacao entre fontes local e do runner: 8% dos pixels).
  await pagina.evaluate(() => window.scrollTo(0, 0));
  await pagina.waitForTimeout(150);
  const foto = await pagina.screenshot({ fullPage: false });
  writeFileSync(join(capturas, `${nome}.png`), foto);
  const baselineCaminho = new URL(`../web/tests/visual-baselines/${nome}.png`, import.meta.url).pathname;
  if (atualizar || !existsSync(baselineCaminho)) {
    mkdirSync(new URL("../web/tests/visual-baselines/", import.meta.url).pathname, { recursive: true });
    writeFileSync(baselineCaminho, foto);
    console.log(`${nome}: baseline ${atualizar ? "atualizada" : "criada"}`);
  } else {
    const atual = PNG.sync.read(foto);
    const base = PNG.sync.read(readFileSync(baselineCaminho));
    if (atual.width !== base.width || atual.height !== base.height) {
      console.error(`FALHA ${nome}: dimensao mudou ${base.width}x${base.height} para ${atual.width}x${atual.height}`);
      falhas++;
    } else {
      const diff = new PNG({ width: atual.width, height: atual.height });
      const diferentes = pixelmatch(base.data, atual.data, diff.data, atual.width, atual.height, { threshold: 0.2 });
      const razao = diferentes / (atual.width * atual.height);
      console.log(`${nome}: regressao visual ${(razao * 100).toFixed(2)}% de pixels diferentes (teto 8%)`);
      if (razao > 0.08) { console.error(`FALHA ${nome}: regressao visual acima do teto`); falhas++; }
    }
  }
  console.log(`${nome}: console ${mensagens.length} mensagens, axe critico/serio ${axe.length}, overflow ${overflow}px, carregando ${carregando.altura}px sem shift`);
  await pagina.close();

  // Estado vazio da estacao em pagina limpa: limpar as estruturas
  // mostra o vazio com a proxima acao e desabilita registrar.
  const paginaVazio = await navegador.newPage({ viewport: { width: largura, height: altura } });
  await paginaVazio.goto(url, { waitUntil: "networkidle" });
  await paginaVazio.click("#limpar-estruturas");
  const vazio = await paginaVazio.evaluate(() => ({
    visivel: !document.getElementById("vazio-estruturas").hidden,
    texto: document.getElementById("vazio-estruturas").textContent,
    registrarDesabilitado: document.querySelector('#form-resposta button[type="submit"]').disabled,
  }));
  ok(vazio.visivel && /adicione/i.test(vazio.texto) && vazio.registrarDesabilitado,
    `${nome}: vazio da estacao com proxima acao (${JSON.stringify(vazio)})`);
  await paginaVazio.close();
}

// Matriz de larguras A149/A150: 320 a 1920 px e paisagens, rolagem
// ate o fim, zero rolagem horizontal e alvo de toque de 44 px.
const matriz = [
  [320, 700], [390, 844], [430, 900], [768, 1024], [1024, 768],
  [1280, 800], [1440, 900], [1920, 1080], [844, 390], [1024, 768],
];
for (const [largura, altura] of matriz) {
  const paginaMatriz = await navegador.newPage({ viewport: { width: largura, height: altura } });
  await paginaMatriz.goto(url, { waitUntil: "networkidle" });
  const medida = await paginaMatriz.evaluate(() => {
    window.scrollTo(0, document.body.scrollHeight);
    const botoes = [...document.querySelectorAll("button")].filter((b) => b.offsetParent !== null);
    return {
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      fimAlcancado: window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2,
      menorBotao: Math.min(...botoes.map((b) => b.getBoundingClientRect().height)),
    };
  });
  ok(medida.overflow <= 0, `matriz ${largura}x${altura}: overflow ${medida.overflow}px`);
  ok(medida.fimAlcancado, `matriz ${largura}x${altura}: rolagem ate o fim`);
  ok(medida.menorBotao >= 44, `matriz ${largura}x${altura}: menor alvo de toque ${medida.menorBotao}px`);
  console.log(`matriz ${largura}x${altura}: overflow ${medida.overflow}px, fim ${medida.fimAlcancado}, menor botao ${medida.menorBotao}px`);
  await paginaMatriz.close();
}

await navegador.close();
servidor.close();
if (falhas) { console.error(`gate visual: ${falhas} falha(s)`); process.exit(1); }
console.log("gate visual verde: screenshot desktop/tablet/mobile, matriz de larguras 320 a 1920 e paisagens, estados carregando/vazio/erro, console zero, axe, overflow, regressao visual");
