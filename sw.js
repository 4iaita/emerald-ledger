// Written by build.py (src/load.js): keeps this build's files for offline use. Don't edit; build again.
const BUILD = "d05efeeb47c9";
const FILES = ["./", "data/models.js?v=720cfeafd6", "data/skins.js?v=491bc80c43", "manifest.webmanifest", "favicon.ico", "icon.svg", "apple-touch-icon.png", "icon-192.png", "icon-512.png"];
const FONTS = "https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@400;600&family=Karla:wght@400;500;600;700;800&display=swap";
const CACHE = "emerald-ledger-" + BUILD, FONT_CACHE = "emerald-ledger-fonts";
// Each file fresh from the server (not the browser's own cache, which may hold the last build's page), then the fonts, if it can.
self.addEventListener("install", e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(FILES.map(f => new Request(f, { cache: "reload" })));
  try {
    const fonts = await caches.open(FONT_CACHE), css = await fetch(FONTS);
    const urls = [...(await css.clone().text()).matchAll(/url\((https:[^)]+)\)/g)].map(m => m[1]);
    await fonts.put(FONTS, css);
    await Promise.all(urls.map(async u => { if (!(await fonts.match(u))) await fonts.put(u, await fetch(u)); }));
  } catch {}
  await self.skipWaiting();
})()));
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("emerald-ledger-") && k !== CACHE && k !== FONT_CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
// This build's files from the cache, the page whatever its address (the folder, index.html, a #tab); the fonts from theirs once
// they've been fetched; anything else from the server as usual.
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url), home = new URL("./", self.registration.scope);
  if (req.method !== "GET") return;
  if (url.origin === location.origin) {
    const page = req.mode === "navigate" && (url.pathname === home.pathname || url.pathname === home.pathname + "index.html");
    e.respondWith(caches.open(CACHE).then(c => c.match(page ? home.href : req)).then(hit => hit || fetch(req)));
  } else if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(caches.open(FONT_CACHE).then(async c => (await c.match(req)) || fetch(req).then(res => {
      if (res.ok || res.type === "opaque") c.put(req, res.clone());
      return res;
    })));
  }
});
