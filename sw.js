const CACHE_PREFIX = "englishflow-v";
const CACHE_VERSION = 44;
const CACHE_NAME = `${CACHE_PREFIX}${CACHE_VERSION}`;
const QA_SCOPE = "";
if (QA_SCOPE && new URL(self.registration.scope).pathname !== QA_SCOPE) {
  throw new Error("EnglishFlow QA worker must use its own scope");
}
const ASSETS = [
  "./",
  "./index.html",
  "./style.css?v=43",
  "./app.js?v=44",
  "./config.js?v=20",
  "./manifest.json",
  "./manifest.json?v=brand-1",
  "./data/words.json",
  "./data/phrases.json",
  "./data/dialogues.json",
  "./data/quizzes.json",
  "./data/sentences.json",
  "./data/pairs.json",
  "./data/blanks.json",
  "./licenses/CMUdict.txt",
  "./icons/study-books-3d.png",
  "./words/index.html",
  "./words/style.css",
  "./words/app.js?v=release-1",
  "./icons/brand/horizontal-light.svg",
  "./icons/brand/horizontal-dark.svg",
  "./icons/brand/vertical-light.svg",
  "./icons/brand/vertical-dark.svg",
  "./icons/brand/favicon.svg",
  "./icons/brand/favicon-32.png",
  "./icons/brand/favicon-16.png",
  "./icons/brand/apple-touch-icon.png",
  "./icons/brand/app-icon-192.png",
  "./icons/brand/app-icon-512.png",
  "./icons/brand/app-icon-maskable-512.png",
  "./favicon.ico?v=brand-1",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key.startsWith(CACHE_PREFIX) && /^\d+$/.test(key.slice(CACHE_PREFIX.length)) && key.startsWith("englishflow-") && key !== CACHE_NAME)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin ||
      !url.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  const cache = caches.open(CACHE_NAME);
  const network = fetch(request);
  event.waitUntil(network.then((response) => {
    if (!response.ok) return;
    const copy = response.clone();
    return cache.then((store) => store.put(request, copy));
  }).catch(() => {}));
  event.respondWith(
    network.catch(async () => (await (await cache).match(request))
        || (request.mode === "navigate" ? await (await cache).match(
          url.pathname.endsWith("/words/index.html") ? "./words/index.html" : "./index.html",
        ) : undefined)
        || Response.error()),
  );
});
