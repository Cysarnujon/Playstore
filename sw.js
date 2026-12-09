const CACHE_NAME = "playstore-offline-v21";
const FILES = [
  "./",
  "./index.html",
  "./matematica/",
  "./matematica/index.html",
  "./sudoku/",
  "./sudoku/index.html",
  "./palavras-cruzadas/",
  "./palavras-cruzadas/index.html",
  "./xadrez/",
  "./xadrez/index.html",
  "./xadrez/stockfish-worker.js",
  "./snake-io/",
  "./snake-io/index.html"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  // Sempre tenta buscar a página publicada sem reutilizar uma resposta HTTP antiga.
  if (event.request.mode === "navigate") {
    const freshRequest = new Request(event.request, { cache: "no-store" });
    event.respondWith(
      fetch(freshRequest)
        .then(response => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match(event.request).then(cached => cached || caches.match("./index.html")))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        if (response && response.ok && new URL(event.request.url).origin === self.location.origin) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        }
        return response;
      }).catch(() => caches.match("./index.html"));
    })
  );
});
