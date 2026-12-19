const cacheName = "alba-menu-v1";
const home = new URL("./", self.registration.scope).href;

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([
      home, "./manifest.webmanifest", "./alba-192.png", "./alba-512.png",
      "./WhatsApp Image 2026-05-04 at 3.06.17 PM.jpeg",
      "./images/caesar-chicken-burger.webp", "./images/cheese-board-wine.webp"
    ].map(path => new Request(new URL(path, home), { cache: "reload" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || !request.url.startsWith(home)) return;
  const url = new URL(request.url);
  const page = [home, home + "index.html"].includes(url.origin + url.pathname);
  if (!page && !["image", "manifest"].includes(request.destination)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const key = page ? home : request.url;
    try {
      const response = await fetch(request, { cache: "no-cache" });
      if (response.ok && !response.redirected) {
        await cache.put(key, response.clone()).catch(() => {});
      }
      if (response.status < 500) return response;
      return (await cache.match(key)) || response;
    } catch {
      return (await cache.match(key)) || Response.error();
    }
  })());
});
