const CACHE_PREFIX = "englishflow-v";
const CACHE_VERSION = 34;
const CACHE_NAME = `${CACHE_PREFIX}${CACHE_VERSION}`;
const QA_SCOPE = "";
if (QA_SCOPE && new URL(self.registration.scope).pathname !== QA_SCOPE) {
  throw new Error("EnglishFlow QA worker must use its own scope");
}
const ASSETS = [
  "./",
  "./index.html",
  "./style.css?v=34",
  "./app.js?v=34",
  "./config.js?v=20",
  "./manifest.json",
  "./data/words.json",
  "./data/phrases.json",
  "./data/dialogues.json",
  "./data/quizzes.json",
  "./data/sentences.json",
  "./data/pairs.json",
  "./data/blanks.json",
  "./licenses/CMUdict.txt",
  "./icons/icon.svg",
  "./icons/englishflow-logo.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./favicon.ico?v=22",
  "./icons/apple-touch-icon.png?v=21",
  "./icons/favicon-32.png?v=22",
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
        .filter((key) => key.startsWith(CACHE_PREFIX) && /^\d+$/.test(key.slice(CACHE_PREFIX.length)) && key !== CACHE_NAME)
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
        || (request.mode === "navigate" ? await (await cache).match("./index.html") : undefined)
        || Response.error()),
  );
});
