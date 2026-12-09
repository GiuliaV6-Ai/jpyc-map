// ホーム画面に追加（アプリ化）・電波が弱いとき用。
// サイト本体は「最新を取りに行き、だめなら前回の分」。
// 地図タイルは見た場所を端末に残し（上限あり）、ライブラリは一度取ったものを使い回す。
const CACHE = "jpyc-map-v123";
const LIB = "jpyc-lib-v1";
const TILES = "jpyc-tiles-v1";
const TILE_MAX = 1500;
const SHELL = ["./", "./index.html", "./config.js", "./cities.json", "./manifest.webmanifest", "./icons/icon-192.png", "./bo.webp?v=2", "./bo-face.webp?v=2", "./bo-line.png", "./i18n-ko.js?v=5"];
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
  if (u.origin === location.origin && u.pathname.startsWith("/s/")) return; // お店のシェア用ページはそのまま通す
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

// ---- 新着のお知らせ（Web Push）----
// 中身の無いプッシュが届いたら、中継サーバーに「何のお知らせか」を聞いて通知を出す。
// iPhoneに出た通知は Apple Watch にも出る。
const PUSH_API = "https://jpyc-x-login.ryobute27.workers.dev/push/msg";
self.addEventListener("push", (e) => {
  e.waitUntil((async () => {
    let m = null;
    try { const d = e.data && e.data.json(); if (d && d.title) m = d; } catch {}
    if (!m) {
      try {
        const s = await self.registration.pushManager.getSubscription();
        if (s) m = await fetch(PUSH_API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ endpoint: s.endpoint }) }).then((r) => r.json());
      } catch {}
    }
    if (!m || !m.title) m = { title: "JPYCツカエルMAP", body: "新しいお店が登録されました", url: "./" };
    await self.registration.showNotification(m.title, { body: m.body || "", icon: "./icons/icon-192.png", badge: "./icons/icon-192.png", tag: "jpyc-newspot", data: { url: m.url || "./" } });
  })());
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "./", self.registration.scope).href;
  e.waitUntil((async () => {
    const list = await clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of list) { if (c.url.startsWith(self.registration.scope) && "focus" in c) { await c.focus(); if ("navigate" in c) { try { await c.navigate(url); } catch {} } return; } }
    if (clients.openWindow) await clients.openWindow(url);
  })());
});
