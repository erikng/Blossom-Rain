const version = "07806c478785e6ec";
const assets = ["/app.112b2fdf.wasm", "/app.f503a5a8.css", "/brewing.c379d8dd.js", "/feature-loader.b535346f.js", "/icon-180.png", "/icon-256.png", "/icon-512.png", "/icon-adapter.a811b4fa.js", "/image-pipeline.5feb1a0a.js", "/index.186773cb.js", "/", "/manifest.webmanifest", "/render-worker.3f0854a0.js", "/runtime-deferred.46382ab8.js", "/runtime-shared.521a86c0.js", "/styles.154bf976.css"];
// The packager prefixes this file with the content version and the list of
// uncompressed assets. An update activates when the previous app windows close.
const prefix = "blossom-rain-";
const cacheName = prefix + version;

self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(assets.map(path => new Request(path, {
      cache: path === "/" || path.endsWith(".webmanifest") ? "reload" : "default"
    })))));
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;
  const path = url.pathname === "/index.html" ? "/" : url.pathname;
  if (!assets.includes(path)) return;
  event.respondWith(caches.open(cacheName).then(async cache =>
    (await cache.match(path)) || fetch(request)));
});
