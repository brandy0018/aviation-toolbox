const prefix = "aviation-toolbox-rest-calculator-";
const cacheName = prefix + "1.2.2";
const assets = [
  "./",
  "./index.html",
  "./app.mjs",
  "./core.mjs",
  "./style.css",
  "./manifest.webmanifest",
  "./icons/180.png",
  "./icons/192.png",
  "./icons/512.png",
].map((path) => new URL(path, self.registration.scope).href);
self.addEventListener("install", (event) =>
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) =>
        cache.addAll(
          assets.map((url) => new Request(url, { cache: "reload" })),
        ),
      ),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== cacheName)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || !assets.includes(req.url)) return;
  event.respondWith(
    caches
      .open(cacheName)
      .then(async (cache) => (await cache.match(req)) || fetch(req)),
  );
});
