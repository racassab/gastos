// Ao mudar qualquer arquivo do app, aumente a versão para os celulares baixarem a atualização.
const VERSION = "gastos-v11";
const FILES = [
  "./", "index.html", "manifest.webmanifest", "firebase.js?v=2", "firebase-config.js",
  "fonts/sg-400.woff2", "fonts/sg-600.woff2", "fonts/sg-700.woff2", "fonts/sg-800.woff2",
  "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png"
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
function redePrimeiro(e, chave) {
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(chave, c)); }
    return r;
  }).catch(() => caches.match(chave)));
}
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  // Login e banco de dados (Google/Firebase) vão direto para a internet.
  if (url.origin !== self.location.origin) return;
  // Página e configuração: tenta a rede (para pegar atualizações) e cai no cache sem internet.
  if (e.request.mode === "navigate") return redePrimeiro(e, "index.html");
  if (url.pathname.endsWith("/firebase-config.js")) return redePrimeiro(e, "firebase-config.js");
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
