import {
  bandaSupervisao, classificar, formatarKmh, gerarRelatorioTexto,
  pulsosParaKmh, respostasParaCsv, resumirEstruturas, rotuloEstrutura,
  validarEstrutura, validarResposta,
} from "./core.js";
import { CENARIOS, CONTEXTO_INMET, LEITURA_DO_ALERTA } from "./dados.js";

const $ = (id) => document.getElementById(id);
const CHAVE_ESTRUTURAS = "rajada-que-avisa:estruturas";
const CHAVE_RESPOSTAS = "rajada-que-avisa:respostas";

function lerLocal(chave, padrao) {
  try {
    const bruto = localStorage.getItem(chave);
    const valor = bruto ? JSON.parse(bruto) : padrao;
    return Array.isArray(valor) ? valor : padrao;
  } catch {
    return padrao;
  }
}
function gravarLocal(chave, valor) {
  try { localStorage.setItem(chave, JSON.stringify(valor)); } catch { /* navegador sem armazenamento: segue em memoria */ }
}

let estruturas = lerLocal(CHAVE_ESTRUTURAS, [
  { nome: "Toldo da loja", tipo: "toldo-e-placa", rajadaKmh: 58, leituraOk: true },
  { nome: "Placa da fachada", tipo: "toldo-e-placa", rajadaKmh: 82, leituraOk: true },
  { nome: "Cobertura da garagem", tipo: "cobertura-leve", rajadaKmh: 44, leituraOk: true },
]);
let respostas = lerLocal(CHAVE_RESPOSTAS, []);

function estruturaEmEdicao() {
  const limiarBruto = $("limiar-critico").value.trim();
  return {
    nome: $("nome").value.trim(),
    tipo: $("tipo").value,
    rajadaKmh: Number($("rajada").value),
    leituraOk: $("leitura").checked,
    ...(limiarBruto === "" ? {} : { limiarCritico: Number(limiarBruto) }),
  };
}

function mostrarErro(id, mensagens) {
  const el = $(id);
  if (!mensagens || mensagens.length === 0) { el.hidden = true; el.textContent = ""; return; }
  el.hidden = false;
  el.textContent = mensagens.join(" ");
}

function atualizarResultado() {
  const estrutura = estruturaEmEdicao();
  $("rajada-saida").textContent = formatarKmh(estrutura.rajadaKmh);
  $("numero-rajada").textContent = String(Math.round(estrutura.rajadaKmh));
  // Biruta viva: caida no vento fraco, horizontal na rajada forte.
  const angulo = Math.max(0, 26 - estrutura.rajadaKmh * 0.3);
  $("biruta").style.setProperty("--angulo-biruta", `${angulo}deg`);
  const c = classificar(estrutura);
  const estado = $("estado");
  estado.textContent = c.rotulo;
  estado.dataset.estado = c.estado;
  $("acao").textContent = c.acao;
  $("margem").textContent = c.margemAteCritico === null
    ? "Sem leitura não há margem segura: confira o sensor e trate a estrutura como exposta."
    : (c.margemAteCritico === 0
      ? `A rajada alcançou o limiar crítico de ${formatarKmh(c.limiares.critico)} desta estrutura.`
      : `Faltam ${formatarKmh(c.margemAteCritico)} para o limiar crítico de ${formatarKmh(c.limiares.critico)} (atenção ${formatarKmh(c.limiares.atencao)}, recolher ${formatarKmh(c.limiares.recolher)}).`);
  $("marca-atencao").textContent = `atenção ${c.limiares.atencao}`;
  $("marca-recolher").textContent = `recolher ${c.limiares.recolher}`;
  $("marca-critico").textContent = `crítico ${c.limiares.critico}`;
  const regua = $("regua-preenchida");
  regua.style.width = `${Math.min(100, (c.rajadaKmh / 140) * 100)}%`;
  regua.dataset.estado = c.estado;
  $("regua-marca-critico").textContent = `crítico ${c.limiares.critico} km/h`;
  const sinal = $("carimbo");
  $("sinal-texto").textContent = c.rotulo;
  sinal.dataset.estado = c.estado;
  sinal.setAttribute("aria-busy", "false");
}

function renderizarEstruturas() {
  const lista = $("lista-estruturas");
  lista.replaceChildren();
  const resumo = resumirEstruturas(estruturas);
  $("resumo").textContent = estruturas.length === 0
    ? "Nenhuma estrutura ainda."
    : `${resumo.total} estrutura(s): ${resumo.calmo} em calmo, ${resumo.atencao} em atenção, ${resumo.recolher} para recolher, ${resumo.critico} em crítico, ${resumo.semLeitura} sem leitura.`;
  $("vazio-estruturas").hidden = estruturas.length > 0;
  estruturas.forEach((estrutura, indice) => {
    const c = classificar(estrutura);
    const li = document.createElement("li");
    const nome = document.createElement("strong");
    nome.textContent = estrutura.nome;
    const detalhe = document.createElement("span");
    detalhe.textContent = `${rotuloEstrutura(estrutura.tipo)} - rajada de ${formatarKmh(c.rajadaKmh)}, crítico em ${formatarKmh(c.limiares.critico)}`;
    const etiqueta = document.createElement("span");
    etiqueta.className = "etiqueta";
    etiqueta.dataset.estado = c.estado;
    etiqueta.textContent = c.rotulo;
    const remover = document.createElement("button");
    remover.type = "button";
    remover.className = "secundario";
    remover.textContent = "Remover";
    remover.setAttribute("aria-label", `Remover ${estrutura.nome}`);
    remover.addEventListener("click", () => {
      estruturas = estruturas.filter((_, i) => i !== indice);
      gravarLocal(CHAVE_ESTRUTURAS, estruturas);
      renderizarEstruturas();
    });
    li.append(nome, detalhe, etiqueta, remover);
    lista.append(li);
  });
  const select = $("resp-estrutura");
  select.replaceChildren();
  estruturas.forEach((estrutura, indice) => {
    const opcao = document.createElement("option");
    opcao.value = String(indice);
    opcao.textContent = estrutura.nome;
    select.append(opcao);
  });
  $("form-resposta").querySelector("button[type=submit]").disabled = estruturas.length === 0;
}

function renderizarRespostas() {
  const lista = $("lista-respostas");
  lista.replaceChildren();
  $("vazio-resp").hidden = respostas.length > 0;
  for (const registro of [...respostas].reverse()) {
    const li = document.createElement("li");
    const quando = new Date(registro.quando);
    const texto = document.createElement("span");
    texto.textContent = `${quando.toLocaleString("pt-BR")} - ${registro.estruturaNome} (${rotuloEstrutura(registro.tipo)}): ${(registro.acoes ?? []).join(", ")}; pico de ${formatarKmh(registro.rajadaPicoKmh)}`;
    li.append(texto);
    lista.append(li);
  }
}

function baixar(nomeArquivo, conteudo, tipo) {
  const blob = new Blob([conteudo], { type: tipo });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nomeArquivo;
  a.click();
  URL.revokeObjectURL(url);
}

function atualizarCalibracao() {
  const pulsos = Number($("pulsos").value);
  const segundos = Number($("segundos").value);
  const fator = Number($("fator").value);
  $("pulsos-saida").textContent = String(pulsos);
  $("segundos-saida").textContent = String(segundos);
  const kmh = pulsosParaKmh(pulsos, segundos, fator);
  $("resultado-calibracao").textContent = kmh === null
    ? "Calibração inválida: confira pulsos, janela e fator."
    : `${pulsos} pulsos em ${segundos} s com fator ${String(fator).replace(".", ",")} dão ${formatarKmh(kmh)}.`;
  const leitura = Number($("leitura-adc").value);
  $("leitura-saida").textContent = String(leitura);
  const banda = bandaSupervisao(leitura);
  $("resultado-supervisao").textContent = banda === "falha"
    ? `Leitura ${leitura} fora das bandas: curto ou cabo rompido. Isso é sem leitura, nunca vento calmo.`
    : `Leitura ${leitura} na banda de contato ${banda}: circuito íntegro, o pulso pode ser contado.`;
}

function renderizarContexto() {
  const caixa = $("contexto-inmet");
  const titulo = document.createElement("h3");
  titulo.textContent = CONTEXTO_INMET.titulo;
  const ul = document.createElement("ul");
  for (const fato of CONTEXTO_INMET.fatos) {
    const li = document.createElement("li");
    li.textContent = fato;
    ul.append(li);
  }
  const fonte = document.createElement("p");
  fonte.className = "fonte";
  const link = document.createElement("a");
  link.href = CONTEXTO_INMET.url;
  link.textContent = "Alertas do INMET";
  fonte.append(
    document.createTextNode(`Fonte: ${CONTEXTO_INMET.fonte}, publicado em 19/12/2026. Contexto datado, válido até 31/01/2027, não é dado em tempo real. `),
    link,
  );
  caixa.append(titulo, ul, fonte);

  const alerta = $("contexto-alerta");
  const tituloAlerta = document.createElement("h3");
  tituloAlerta.textContent = "O que o alerta oficial pede";
  const texto = document.createElement("p");
  texto.textContent = LEITURA_DO_ALERTA.texto;
  const fonteAlerta = document.createElement("p");
  fonteAlerta.className = "fonte";
  const linkInmet = document.createElement("a");
  linkInmet.href = LEITURA_DO_ALERTA.url;
  linkInmet.textContent = "INMET";
  fonteAlerta.append(document.createTextNode("Fonte conferida em 21/12/2026: "), linkInmet, document.createTextNode("."));
  alerta.append(tituloAlerta, texto, fonteAlerta);
}

for (const botao of document.querySelectorAll("[data-cenario]")) {
  botao.addEventListener("click", () => {
    const cenario = CENARIOS.find((c) => c.id === botao.dataset.cenario);
    if (!cenario) return;
    for (const b of document.querySelectorAll("[data-cenario]")) b.setAttribute("aria-pressed", String(b === botao));
    $("tipo").value = cenario.tipo;
    $("rajada").value = String(cenario.rajadaKmh);
    $("leitura").checked = cenario.leituraOk;
    $("resp-pico").value = String(cenario.rajadaKmh);
    atualizarResultado();
  });
}
for (const id of ["nome", "tipo", "rajada", "limiar-critico", "leitura"]) {
  $(id).addEventListener("input", atualizarResultado);
  $(id).addEventListener("change", atualizarResultado);
}

$("form-estrutura").addEventListener("submit", (evento) => {
  evento.preventDefault();
  const estrutura = estruturaEmEdicao();
  const validacao = validarEstrutura(estrutura);
  mostrarErro("erro-form", validacao.erros);
  if (!validacao.ok) return;
  estruturas = [...estruturas, { ...estrutura, nome: validacao.nome }];
  gravarLocal(CHAVE_ESTRUTURAS, estruturas);
  renderizarEstruturas();
});

$("limpar-estruturas").addEventListener("click", () => {
  estruturas = [];
  gravarLocal(CHAVE_ESTRUTURAS, estruturas);
  renderizarEstruturas();
});

$("form-resposta").addEventListener("submit", (evento) => {
  evento.preventDefault();
  $("sucesso-resp").hidden = true;
  const indice = Number($("resp-estrutura").value);
  const estrutura = estruturas[indice];
  if (!estrutura) { mostrarErro("erro-resp", ["Adicione uma estrutura antes de registrar a resposta."]); return; }
  const acoes = [...document.querySelectorAll("input[name=acao-resp]:checked")].map((i) => i.value);
  const registro = {
    quando: new Date().toISOString(),
    estruturaNome: estrutura.nome,
    tipo: estrutura.tipo,
    acoes,
    rajadaPicoKmh: Number($("resp-pico").value),
  };
  const validacao = validarResposta(registro);
  mostrarErro("erro-resp", validacao.erros);
  if (!validacao.ok) return;
  respostas = [...respostas, registro];
  gravarLocal(CHAVE_RESPOSTAS, respostas);
  renderizarRespostas();
  const sucesso = $("sucesso-resp");
  sucesso.hidden = false;
  sucesso.textContent = `Resposta de ${estrutura.nome} registrada com pico de ${formatarKmh(registro.rajadaPicoKmh)}. Fixação conferida: a próxima rajada encontra a estrutura firme.`;
});

$("exportar-csv").addEventListener("click", () => baixar("rajada-que-avisa-respostas.csv", respostasParaCsv(respostas), "text/csv;charset=utf-8"));
$("exportar-json").addEventListener("click", () => baixar("rajada-que-avisa.json", JSON.stringify({ estruturas, respostas }, null, 2) + "\n", "application/json"));
$("exportar-txt").addEventListener("click", () => baixar("rajada-que-avisa-relatorio.txt", gerarRelatorioTexto(estruturas, respostas, new Date().toISOString()), "text/plain;charset=utf-8"));
$("limpar-historico").addEventListener("click", () => {
  respostas = [];
  gravarLocal(CHAVE_RESPOSTAS, respostas);
  renderizarRespostas();
});
for (const id of ["pulsos", "segundos", "fator", "leitura-adc"]) $(id).addEventListener("input", atualizarCalibracao);

atualizarResultado();
renderizarEstruturas();
renderizarRespostas();
atualizarCalibracao();
renderizarContexto();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => { /* offline e opcional */ });
}
