// Le site s'ouvre depuis le téléphone, même sans réseau. Une nouvelle version est prise en arrière-plan, puis montrée à l'ouverture suivante.
const C = "dix-sept-soleils", FICHIERS = ["./", "version.txt", "manifest.webmanifest", "icone-192.png", "icone-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
const verifie = async () => {
  const c = await caches.open(C), r = await fetch("version.txt", { cache: "no-store" }); if (!r.ok) return;
  const neuf = await r.clone().text(), vieux = await c.match("version.txt").then(x => x && x.text()); if (neuf === vieux) return;
  const p = await fetch("./", { cache: "no-cache" }); if (p.ok && (await p.clone().text()).includes(neuf)) { await c.put("./", p); await c.put("version.txt", r); }
};
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.mode === "navigate") { e.respondWith(caches.open(C).then(c => c.match("./")).then(r => r || fetch(e.request))); e.waitUntil(verifie().catch(() => {})); }
  else e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
