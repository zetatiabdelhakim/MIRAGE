// sw.js: keeps the whole game on the device, so it can be played offline.
const CACHE = "mirage-1";
const FILES = [
  "./", "index.html", "style.css", "app.js", "game.js", "sound.js", "manifest.webmanifest",
  "icon.svg", "wordmark.svg", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png",
  "data/drawings.json", "data/en.json", "data/fr.json", "data/ar.json",
  "fonts/marcellus.woff2", "fonts/forum-figures.woff2", "fonts/ysabeau-office.woff2", "fonts/el-messiri.woff2",
];

addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
  skipWaiting();
});

addEventListener("activate", event => {
  const removeOld = names => Promise.all(names.filter(name => name !== CACHE).map(name => caches.delete(name)));
  event.waitUntil(caches.keys().then(removeOld).then(() => clients.claim()));
});

// The network first, so a new version arrives at once. Without a network, the saved copy.
addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET" || !request.url.startsWith(registration.scope)) return;
  event.respondWith(answer(request));
});

async function answer(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch {
    return (await cache.match(request, { ignoreSearch: true })) ?? Response.error();
  }
}
