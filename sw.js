// Comidadle production service worker. Increment on every public release.
const CACHE_VERSION = "v3.8.0-contrarreloj";
const CACHE_NAME = "comidadle-production-" + CACHE_VERSION;
const APP_SHELL = ["./", "./index.html", "./manifest.json"];
const CDN_ASSETS = [
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js",
  "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js",
  "https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js",
  "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,800;9..144,900&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
];
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all([...APP_SHELL.map(url => cache.add(new Request(url, {cache: "reload"})).catch(() => {})), ...CDN_ASSETS.map(url => cache.add(url).catch(() => {}))]);
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith("comidadle-production-") && name !== CACHE_NAME).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});
const SUPABASE_HOST = "dacgheuzlhybesnqjqzn.supabase.co";
async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  try { const response = await fetch(request); if (response.ok) cache.put(request, response.clone()); return response; }
  catch (_) { return (await cache.match(request)) || new Response("Sin conexión y sin copia guardada.", {status:503,headers:{"Content-Type":"text/plain;charset=utf-8"}}); }
}
async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const saved = await cache.match(request); if (saved) return saved;
  const response = await fetch(request); if (response.ok) cache.put(request, response.clone()); return response;
}
self.addEventListener("fetch", event => {
  const request = event.request; if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.hostname === SUPABASE_HOST) return; // auth, rankings and account data must always be live
  if (["cdn.jsdelivr.net", "fonts.googleapis.com", "fonts.gstatic.com"].includes(url.hostname)) { event.respondWith(cacheFirst(request)); return; }
  if (url.origin === self.location.origin || request.mode === "navigate") event.respondWith(networkFirst(request));
});
