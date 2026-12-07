const CACHE_NAME = "iso-kanri-v2";   // 版 12/7-2
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.url.includes("firestore.googleapis.com")) return;
  // ネットワーク優先: 常に最新を取りに行き、オフライン時のみキャッシュにフォールバック
  // 版 12/7-2：ページ(HTML)と部品(JS)は「変わっていないか」をGitHubに確かめてから使う(上げた版がすぐ出るように)。
  //   変わっていなければ小さい返事(304)だけなので軽い。Firestore の読み取りとは関係ない
  const u = event.request.url, isPage = event.request.mode === "navigate" || /\.(html|js)(\?|$)/.test(u);
  const req = (isPage && u.startsWith(self.location.origin)) ? fetch(u, { cache: "no-cache", credentials: "same-origin" }) : fetch(event.request);
  event.respondWith(
    req
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
