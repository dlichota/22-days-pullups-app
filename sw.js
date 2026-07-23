// Service worker for the 22-Day Pullups app.
// Precaches the app shell so the tracker works offline and installs like a native app,
// but serves content network-first so the app always reflects the latest deploy when online.

const CACHE_VERSION = "pullups22-v4";
const APP_SHELL = [
  "./index.html",
  "./style.css",
  "./app.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-512-maskable.png"
];

// Force update: Skip waiting immediately so new service worker activates
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting(); // Force the waiting service worker to become active
});

// Clean up old caches and claim clients immediately
self.addEventListener("activate", (event) => {
  event.waitUntil(
    Promise.all([
      // Delete old caches
      caches.keys().then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_VERSION)
            .map((key) => caches.delete(key))
        )
      ),
      // Claim all clients (pages) immediately so they use the new SW
      self.clients.claim()
    ])
  );
});

// Network-first for same-origin GET requests so the newest deploy always wins when
// the device is online; fall back to the cached copy (and cached shell) when offline.
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  // Only manage same-origin requests; let the browser handle cross-origin assets (badges, etc.).
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        // Cache successful same-origin responses so they're available offline next time.
        if (response && response.ok && response.type === "basic") {
          const clone = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(request, clone));
        }
        return response;
      })
      .catch(() =>
        caches.match(request).then((cached) => {
          if (cached) return cached;
          if (request.mode === "navigate") return caches.match("./index.html");
        })
      )
  );
});

// Listen for messages from the client to trigger updates
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});
