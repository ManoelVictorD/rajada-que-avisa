// Cache offline da estacao: somente arquivos do proprio site.
const CACHE = "rajada-que-avisa-v1";
const ARQUIVOS = ["./", "index.html", "styles.css", "src/app.js", "src/core.js", "src/dados.js", "frame-buster.js", './observabilidade-ui.js', "icon.svg", "manifest.webmanifest"];
self.addEventListener("install", (evento) => {
  evento.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (evento) => {
  evento.waitUntil(caches.keys().then((chaves) => Promise.all(chaves.filter((c) => c !== CACHE).map((c) => caches.delete(c)))));
});
self.addEventListener("fetch", (evento) => {
  if (evento.request.method !== "GET") return;
  const url = new URL(evento.request.url);
  if (url.origin !== self.location.origin) return;
  evento.respondWith(caches.match(evento.request).then((cacheado) => cacheado || fetch(evento.request)));
});
