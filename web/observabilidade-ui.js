// Erro acessível, quadros longos e Web Vitals locais, sem rede.
// Medições em window.__observabilidadeUi, sem dado pessoal.
const obs = { erros: [], quadrosLongos: [], vitais: { lcp: null, cls: 0, inp: null } };
window.__observabilidadeUi = obs;
const v = obs.vitais;
const mostrarErro = () => {
  if (document.getElementById('erro-interface')) return;
  const c = document.createElement('div');
  c.id = 'erro-interface'; c.role = 'alert';
  c.textContent = 'Algo falhou nesta tela. Recarregue a página.';
  c.style.cssText = 'position:fixed;inset:auto 1rem 1rem;z-index:9;padding:1rem;' +
    'border:2px solid;background:Canvas;color:CanvasText';
  (document.body || document.documentElement).appendChild(c);
};
addEventListener('error', (e) => { obs.erros.push(String(e.message || 'erro')); mostrarErro(); });
addEventListener('unhandledrejection', () => { obs.erros.push('rejeição'); mostrarErro(); });
const observar = (tipo, tratar, limiar) => {
  try {
    new PerformanceObserver((l) => l.getEntries().forEach(tratar))
      .observe({ type: tipo, buffered: true, durationThreshold: limiar });
  } catch { /* API ausente: degrada sem quebrar. */ }
};
if ('PerformanceObserver' in window) {
  observar('long-animation-frame', (q) => {
    if (q.duration > 50) obs.quadrosLongos.push({ duracaoMs: Math.round(q.duration),
      bloqueioMs: Math.round(q.blockingDuration || 0),
      scripts: (q.scripts || []).map((s) => s.sourceURL || s.name || 'sem nome') });
  });
  observar('largest-contentful-paint', (e) => { v.lcp = Math.round(e.startTime); });
  observar('layout-shift', (e) => { if (!e.hadRecentInput) v.cls = +(v.cls + e.value).toFixed(4); });
  observar('event', (e) => {
    if (e.interactionId && (v.inp === null || e.duration > v.inp)) v.inp = Math.round(e.duration);
  }, 16);
}
