// ホーム画面に追加（アプリ化）・電波が弱いとき用。
// サイト本体は「最新を取りに行き、だめなら前回の分」。
// 地図タイルは見た場所を端末に残し（上限あり）、ライブラリは一度取ったものを使い回す。
const CACHE = "jpyc-map-v320";
const LIB = "jpyc-lib-v1";
const TILES = "jpyc-tiles-v1";
const TILE_MAX = 1500;
const SHELL = ["./", "./index.html", "./styles.css?v=308", "./app.js?v=308", "./i18n.js?v=308", "./cat.js?v=1", "./count-ready.js?v=1", "./filter.js?v=1", "./pop-card.js?v=1", "./qr.js", "./share-sbt.js?v=1", "./config.js", "./cities.json", "./manifest.webmanifest", "./icons/favicon-32.png", "./icons/apple-touch-icon.png", "./icons/icon-192.png", "./icons/icon-512.png", "./bo.webp?v=2", "./bo-face.webp?v=2", "./bo-line.png", "./i18n-ko.js?v=308"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  const keep = [CACHE, LIB, TILES];
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => !keep.includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// 電波が弱いと fetch がなかなか終わらないので、保存済みがあれば数秒で切り替える
function netFirst(req, cacheName, wait, fallback, opt) {
  return caches.open(cacheName).then((c) => c.match(req).then((hit) => new Promise((resolve) => {
    let done = false;
    const finish = (r) => { if (!done && r) { done = true; resolve(r); } };
    const t = hit ? setTimeout(() => finish(hit), wait) : null;
    fetch(req, opt).then((r) => {
      if (r && (r.ok || r.type === "opaque")) { c.put(req, r.clone()).then(() => cacheName === TILES && trim(c)); }
      clearTimeout(t); finish(r);
    }).catch(() => { clearTimeout(t); if (hit) finish(hit); else (fallback ? fallback() : Promise.resolve(Response.error())).then(finish); });
  })));
}
let puts = 0;
function trim(c) {
  if (++puts % 50) return;
  c.keys().then((ks) => { const over = ks.length - TILE_MAX; for (let i = 0; i < over; i++) c.delete(ks[i]); });
}
const LIB_HOSTS = ["cdnjs.cloudflare.com", "www.gstatic.com", "fonts.googleapis.com", "fonts.gstatic.com"];
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (u.origin === location.origin && (u.pathname.startsWith("/s/")||u.pathname.startsWith("/area")||u.pathname.startsWith("/guide")||u.pathname.startsWith("/for-shops")||u.pathname.startsWith("/about")||u.pathname.startsWith("/api/")||u.pathname.startsWith("/stickers/")||u.pathname.startsWith("/warikan")||u.pathname.startsWith("/pop")||u.pathname==="/sitemap.xml")) return; // お店のシェア用ページと印刷データはそのまま通す
  if (u.origin === location.origin) {
    e.respondWith(netFirst(req, CACHE, 4000, () => caches.match("./"), { cache: "no-cache" })); // 更新直後も古い版を混ぜない
  } else if (u.hostname === "cyberjapandata.gsi.go.jp") {
    e.respondWith(netFirst(req, TILES, 3000));
  } else if (LIB_HOSTS.includes(u.hostname)) {
    // バージョン付きのURLなので、保存済みがあればそれを使う
    e.respondWith(caches.open(LIB).then((c) => c.match(req).then((hit) => hit || fetch(req).then((r) => {
      if (r && (r.ok || r.type === "opaque")) c.put(req, r.clone());
      return r;
    }))));
  }
  // それ以外（Firebaseの通信・住所検索など）は触らない
});
