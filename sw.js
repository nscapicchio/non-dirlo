// Gioco disponibile offline. Cambia VERSIONE quando modifichi i file.
const VERSIONE = "nondirlo-v7";
const FILE = [
  "./", "index.html", "css/style.css", "js/cards.js", "js/mimo.js", "js/engine.js", "js/app.js",
  "manifest.webmanifest", "titoli.json", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "icons/bollo.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(FILE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(n => n.startsWith("nondirlo-") && n !== VERSIONE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

// Prima la rete (per avere gli aggiornamenti), poi la copia salvata.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok || r.type === "opaque") {
        const copia = r.clone();
        caches.open(VERSIONE).then(c => c.put(e.request, copia));
      }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
