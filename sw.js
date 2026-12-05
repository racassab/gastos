// Ao mudar qualquer arquivo do app, aumente a versão para os celulares baixarem a atualização.
const VERSION = "gastos-v28";
const FILES = [
  "./", "index.html", "manifest.webmanifest", "firebase.js?v=4", "firebase-config.js",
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
  // "no-cache" pula o cache do navegador (o GitHub Pages guarda a página por até 10 minutos).
  e.respondWith(fetch(e.request.url, { cache: "no-cache", credentials: "same-origin" }).then(r => {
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
// Notificação do resumo mensal (mensagem de dados enviada pelo Firebase Cloud Messaging).
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) {}
  const x = d.data || d.notification || {};
  e.waitUntil(self.registration.showNotification(x.title || "Controle de gastos", {
    body: x.body || "", icon: "icons/icon-192.png", badge: "icons/icon-192.png",
    tag: x.tag || "resumo-grupos", data: { url: x.url || "./#grupos" }
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "./", self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
    for (const c of cs) { if (c.url.startsWith(self.registration.scope) && "focus" in c) { c.navigate(url).catch(() => {}); return c.focus(); } }
    return clients.openWindow(url);
  }));
});
