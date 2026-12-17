import { test } from "node:test";
import assert from "node:assert/strict";
import { onRequestGet as shopGet } from "./s/[id].js";
import { onRequestGet as areaGet } from "./area/[[path]].js";
import { onRequestGet as sitemapGet } from "./sitemap.xml.js";
import { CATALOG_PATH, COOLDOWN_MS, FRESH_MS, prefFromAddress, sitemapPaths, useSeed, visibleSpots } from "./_lib/shops.js";
import { seedRecords } from "./_lib/seed.js";

const ORIGIN = "https://map.test";

function json(status, body) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}
const S = v => ({ stringValue: v });
const I = n => ({ integerValue: String(n) });
const A = xs => ({ arrayValue: { values: xs.map(x => S(x)) } });
function doc(col, id, fields) {
  return { name: `projects/jpyc-map/databases/(default)/documents/${col}/${id}`, fields };
}
const cafe = doc("spots", "sampleCafe", {
  name: S("サンプル喫茶"), addr: S("東京都サンプル区1-2-3"), cat: S("カフェ・バー"), how: S("店頭でQR"), pref: I(13), payNet: A(["Polygon", "Ethereum"]),
});
const shop = doc("spots", "sampleShop", {
  name: S("テスト商店"), addr: S("大阪府サンプル市4-5"), cat: S("飲食"), how: S("レジでQR"), pref: I(27), payNet: A(["Polygon"]),
});
const net = doc("online", "demoNet", {
  name: S("デモネット店"), url: S("https://example.com/demo-shop"), genre: S("食品・飲料"), note: S("見本"), payNet: A(["Polygon"]),
});
const quotaBody = { error: { code: 429, message: "Quota exceeded.", status: "RESOURCE_EXHAUSTED" } };

function memCache() {
  const map = new Map();
  return {
    async match(req) { const hit = map.get(req.url); return hit ? hit.clone() : undefined; },
    async put(req, res) { map.set(req.url, res.clone()); },
    async delete(req) { map.delete(req.url); },
    _map: map,
  };
}
function req(path) { return new Request(ORIGIN + path); }

let chain = Promise.resolve();
function serial(name, fn) {
  test(name, () => {
    const run = chain.then(fn);
    chain = run.then(() => {}, () => {});
    return run;
  });
}

async function env(fn) {
  const prev = { fetch: globalThis.fetch, caches: globalThis.caches, now: Date.now };
  const clock = { t: 1_800_000_000_000 };
  const cache = memCache();
  Date.now = () => clock.t;
  globalThis.caches = { default: cache };
  useSeed(null);
  try { await fn({ cache, clock }); }
  finally {
    useSeed(undefined);
    globalThis.fetch = prev.fetch;
    globalThis.caches = prev.caches;
    Date.now = prev.now;
  }
}
function install(spots, online, reviews) {
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    const u = new URL(url);
    assert.equal(u.hostname, "firestore.googleapis.com");
    assert.equal(init && init.cf, undefined);
    if (u.pathname.endsWith("/reviews")) return reviews ? reviews(u) : json(200, { documents: [] });
    if (u.pathname.endsWith("/documents/spots")) return spots(u);
    if (u.pathname.endsWith("/documents/online")) return online(u);
    return json(404, { error: { code: 404 } });
  };
  globalThis.fetch.calls = calls;
  return calls;
}
const allSpots = () => json(200, { documents: [cafe, shop] });
const allOnline = () => json(200, { documents: [net] });
const quota = () => json(429, quotaBody);

async function getShop(id) {
  return shopGet({ params: { id }, request: req("/s/" + encodeURIComponent(id)) });
}
async function getArea(path) {
  const seg = path.split("/").filter(Boolean);
  const pathname = "/area" + (seg.length ? "/" + seg.join("/") : "");
  return areaGet({ params: { path: seg }, request: req(pathname) });
}
async function getMap() {
  return sitemapGet({ request: req("/sitemap.xml") });
}

serial("shop, area, and sitemap render fictional shops with index,follow", async () => {
  await env(async ({ cache }) => {
    const calls = install(allSpots, allOnline);
    const shopRes = await getShop("sampleCafe");
    const shopHtml = await shopRes.text();
    assert.equal(shopRes.status, 200);
    assert.match(shopRes.headers.get("cache-control"), /s-maxage=600/);
    assert.match(shopRes.headers.get("cache-control"), /stale-while-revalidate=86400/);
    assert.match(shopHtml, /サンプル喫茶/);
    assert.match(shopHtml, /東京都/);
    assert.match(shopHtml, /カフェ・バー/);
    assert.match(shopHtml, /使えるチェーン<\/dt><dd>Polygon・Ethereum/);
    assert.match(shopHtml, /property="og:title" content="サンプル喫茶｜/);
    assert.match(shopHtml, /name="robots" content="index,follow"/);
    assert.doesNotMatch(shopHtml, /noindex/);
    const listed = calls.length;

    const hub = await getArea("");
    const hubHtml = await hub.text();
    assert.equal(hub.status, 200);
    assert.match(hubHtml, /<b>2<\/b> か所・<b>2<\/b> 都道府県/);
    assert.match(hubHtml, /"numberOfItems":2/);
    assert.match(hubHtml, /name="robots" content="index,follow"/);
    assert.equal(calls.length, listed);

    const tokyo = await getArea("tokyo");
    const tokyoHtml = await tokyo.text();
    assert.equal(tokyo.status, 200);
    assert.match(tokyoHtml, /サンプル喫茶/);
    assert.match(tokyoHtml, /（1件）/);
    assert.match(tokyoHtml, /name="robots" content="index,follow"/);
    assert.match(tokyoHtml, /"numberOfItems":1/);

    const online = await getArea("online");
    const onlineHtml = await online.text();
    assert.equal(online.status, 200);
    assert.match(onlineHtml, /デモネット店/);
    assert.match(onlineHtml, /（1件）/);
    assert.match(onlineHtml, /example\.com/);
    assert.match(onlineHtml, /name="robots" content="index,follow"/);

    const osaka = await getArea("osaka");
    assert.match(await osaka.text(), /テスト商店/);
    const cafe = await getArea("cat/cafe");
    const cafeHtml = await cafe.text();
    assert.equal(cafe.status, 200);
    assert.match(cafeHtml, /サンプル喫茶/);
    assert.match(cafeHtml, /name="robots" content="index,follow"/);

    const emptyPref = await getArea("hokkaido");
    assert.equal(emptyPref.status, 302);
    assert.equal(new URL(emptyPref.headers.get("location")).pathname, "/area");

    const xmlRes = await getMap();
    const xml = await xmlRes.text();
    assert.equal(xmlRes.status, 200);
    for (const path of ["/area", "/area/tokyo", "/area/osaka", "/area/online", "/area/cat/cafe", "/area/cat/food", "/s/sampleCafe", "/s/sampleShop", "/guide"]) {
      assert.ok(xml.includes(ORIGIN + path), path);
    }
    assert.equal(xml.includes("/area/hokkaido"), false);
    assert.equal(calls.length, listed);
    assert.ok(cache._map.has(ORIGIN + CATALOG_PATH));
  });
});

serial("a warm edge cache does not call Firestore again", async () => {
  await env(async () => {
    const calls = install(allSpots, allOnline);
    assert.equal((await getShop("sampleCafe")).status, 200);
    const n = calls.length;
    assert.ok(n >= 2);
    globalThis.fetch = () => { throw new Error("firestore should stay cached"); };
    const again = await getShop("sampleCafe");
    assert.equal(again.status, 200);
    assert.match(await again.text(), /サンプル喫茶/);
    const tokyo = await getArea("tokyo");
    assert.match(await tokyo.text(), /サンプル喫茶/);
  });
});

serial("429 with no cache redirects the shop and does not publish a 0-count area", async () => {
  await env(async ({ cache }) => {
    const calls = install(quota, quota);
    const shopRes = await getShop("sampleCafe");
    const fired = calls.length;
    assert.equal(shopRes.status, 302);
    assert.equal(shopRes.headers.get("location"), ORIGIN + "/#spot-sampleCafe");
    assert.match(shopRes.headers.get("cache-control"), /no-store/);
    assert.equal(shopRes.status === 404, false);

    const tokyo = await getArea("tokyo");
    const tokyoHtml = await tokyo.text();
    assert.equal(tokyo.status, 503);
    assert.match(tokyo.headers.get("cache-control"), /no-store/);
    assert.match(tokyoHtml, /読み込めませんでした/);
    assert.equal(tokyoHtml.includes("0件"), false);
    assert.equal(tokyoHtml.includes("0か所"), false);

    const hub = await getArea("");
    assert.equal(hub.status, 503);
    assert.equal((await hub.text()).includes("0か所"), false);

    const online = await getArea("online");
    assert.equal(online.status, 503);

    const xml = await getMap();
    assert.equal(xml.status, 503);
    assert.match(xml.headers.get("cache-control"), /no-store/);
    assert.equal((await xml.text()).includes("<loc>"), false);
    assert.equal(cache._map.has(ORIGIN + "/area/tokyo"), false);
    assert.equal(cache._map.has(ORIGIN + "/sitemap.xml"), false);
    assert.equal(cache._map.has(ORIGIN + CATALOG_PATH), false);
    assert.equal(calls.length, fired);
  });
});

serial("a later 429 serves the cached shops and does not replace them with 0", async () => {
  await env(async ({ cache, clock }) => {
    install(allSpots, allOnline);
    assert.match(await (await getShop("sampleCafe")).text(), /サンプル喫茶/);
    const catalog = await cache.match(new Request(ORIGIN + CATALOG_PATH));
    const fetchedAt = catalog.headers.get("x-fetched-at");
    clock.t += FRESH_MS + 1000;
    install(quota, quota);
    const shopRes = await getShop("sampleCafe");
    assert.equal(shopRes.status, 200);
    assert.match(await shopRes.text(), /サンプル喫茶/);
    const tokyo = await getArea("tokyo");
    const tokyoHtml = await tokyo.text();
    assert.equal(tokyo.status, 200);
    assert.match(tokyoHtml, /サンプル喫茶/);
    assert.match(tokyoHtml, /name="robots" content="index,follow"/);
    assert.equal(tokyoHtml.includes("（0件）"), false);
    const again = await cache.match(new Request(ORIGIN + CATALOG_PATH));
    assert.equal(again.headers.get("x-fetched-at"), fetchedAt);
    const body = await again.json();
    assert.equal(body.spots.length, 2);
    const xml = await (await getMap()).text();
    assert.ok(xml.includes("/area/tokyo"));
    assert.ok(xml.includes("/s/sampleCafe"));
  });
});

serial("a partial list that then 429s is not cached as the whole catalog", async () => {
  await env(async ({ clock }) => {
    let phase = "bad";
    install(u => {
      const token = u.searchParams.get("pageToken");
      if (phase === "bad") {
        if (!token) return json(200, { documents: [cafe], nextPageToken: "p2" });
        return quota();
      }
      if (!token) return json(200, { documents: [cafe], nextPageToken: "p2" });
      return json(200, { documents: [shop] });
    }, allOnline);
    const failed = await getArea("");
    assert.equal(failed.status, 503);
    clock.t += COOLDOWN_MS + 1;
    phase = "good";
    const hub = await getArea("");
    const html = await hub.text();
    assert.equal(hub.status, 200);
    assert.match(html, /<b>2<\/b> か所/);
    assert.match(html, /東京<b>1<\/b>/);
    assert.match(html, /大阪<b>1<\/b>/);
    assert.match(await (await getArea("tokyo")).text(), /サンプル喫茶/);
    assert.match(await (await getArea("osaka")).text(), /テスト商店/);
  });
});

serial("a real empty catalog is noindex and is not stored or listed", async () => {
  await env(async ({ cache }) => {
    const calls = install(() => json(200, { documents: [] }), () => json(200, { documents: [] }));
    const tokyo = await getArea("tokyo");
    const html = await tokyo.text();
    assert.equal(tokyo.status, 200);
    assert.match(html, /0件/);
    assert.match(html, /noindex,follow/);
    assert.match(tokyo.headers.get("cache-control"), /no-store/);
    assert.equal(cache._map.has(ORIGIN + "/area/tokyo"), false);
    const before = calls.length;
    const again = await getArea("tokyo");
    assert.equal(again.status, 200);
    assert.equal(calls.length, before);
    const xml = await (await getMap()).text();
    assert.ok(xml.includes(ORIGIN + "/guide"));
    assert.equal(xml.includes("/area/tokyo"), false);
    assert.equal(xml.includes("/area/online"), false);
    assert.equal(xml.includes("/s/"), false);
    assert.equal(xml.includes(`<loc>${ORIGIN}/area</loc>`), false);
  });
});

serial("reviews failing still leaves the shop page", async () => {
  await env(async () => {
    install(allSpots, allOnline, () => quota());
    const res = await getShop("sampleCafe");
    const html = await res.text();
    assert.equal(res.status, 200);
    assert.match(html, /サンプル喫茶/);
    assert.match(html, /まだ口コミはありません/);
    assert.match(html, /index,follow/);
  });
});

serial("unknown ids and slugs do not call Firestore", async () => {
  await env(async () => {
    globalThis.fetch = () => { throw new Error("should not fetch"); };
    const bad = await getShop("bad id");
    assert.equal(bad.status, 302);
    assert.equal(bad.headers.get("location"), ORIGIN + "/");
    const slug = await getArea("not-a-pref");
    assert.equal(slug.status, 302);
    assert.equal(new URL(slug.headers.get("location")).pathname, "/area");
    const legacy = await areaGet({ params: { path: ["net"] }, request: req("/area/net") });
    assert.equal(legacy.status, 301);
    assert.equal(new URL(legacy.headers.get("location")).pathname, "/area/online");
  });
});

serial("a missing shop is a 404 only after a successful read", async () => {
  await env(async () => {
    install(allSpots, allOnline);
    const missing = await getShop("missingShop");
    assert.equal(missing.status, 404);
    const html = await missing.text();
    assert.match(html, /お店が見つかりませんでした/);
    assert.match(html, /noindex,follow/);
  });
});

serial("429 uses the fallback catalog once, then serves it without another read", async () => {
  await env(async () => {
    useSeed({
      spots: [{ id: "sampleCafe", name: "サンプル喫茶", addr: "東京都サンプル区1-2-3", cat: "カフェ・バー", how: "店頭でQR", nets: ["Polygon", "Ethereum"] }],
      online: [{ name: "デモネット店", url: "https://example.com/demo-shop", genre: "食品・飲料", nets: ["Polygon"] }],
    });
    const calls = install(quota, quota);
    const shopRes = await getShop("sampleCafe");
    const html = await shopRes.text();
    assert.equal(shopRes.status, 200);
    assert.match(html, /サンプル喫茶/);
    assert.match(html, /使えるチェーン<\/dt><dd>Polygon・Ethereum/);
    assert.match(html, /東京都/);
    assert.match(html, /name="robots" content="index,follow"/);
    const n = calls.length;
    assert.ok(n >= 2);
    const tokyo = await getArea("tokyo");
    assert.equal(tokyo.status, 200);
    assert.match(await tokyo.text(), /（1件）/);
    assert.match(await (await getArea("online")).text(), /デモネット店/);
    const xml = await (await getMap()).text();
    assert.ok(xml.includes("/area/tokyo"));
    assert.ok(xml.includes("/s/sampleCafe"));
    assert.equal(xml.includes("/area/hokkaido"), false);
    assert.equal(calls.length, n);
    const missing = await getShop("missingShop");
    assert.equal(missing.status, 302);
    assert.equal(missing.headers.get("location"), ORIGIN + "/#spot-missingShop");
    assert.match(missing.headers.get("cache-control"), /no-store/);
  });
});

serial("prefecture is read from an address and the bundled seed is non-empty", async () => {
  assert.equal(prefFromAddress("東京都サンプル区1-2-3"), 13);
  assert.equal(prefFromAddress("大阪府サンプル市4-5"), 27);
  assert.equal(prefFromAddress(""), 0);
  const { spots, online } = await seedRecords();
  assert.ok(spots.length >= 30);
  assert.ok(online.length >= 30);
});

serial("sitemap omits moved shops, ended trials, and empty prefectures", () => {
  const now = 1_800_000_000_000;
  const catalog = {
    spots: [
      { id: "sampleCafe", name: "サンプル喫茶", pref: 13, cat: "カフェ・バー", st: "", tu: 0 },
      { id: "movedShop", name: "移転サンプル店", pref: 13, cat: "飲食", st: "移転", tu: 0 },
      { id: "endedTrial", name: "終了サンプル店", pref: 27, cat: "飲食", st: "", tu: now - 1000 },
    ],
    online: [],
  };
  const paths = sitemapPaths(catalog, now);
  assert.ok(paths.includes("/area/tokyo"));
  assert.ok(paths.includes("/s/sampleCafe"));
  assert.equal(paths.includes("/s/movedShop"), false);
  assert.equal(paths.includes("/area/osaka"), false);
  assert.equal(paths.includes("/s/endedTrial"), false);
  assert.equal(paths.includes("/area/online"), false);
  assert.equal(visibleSpots(catalog, now).some(s => s.id === "endedTrial"), false);
  assert.equal(visibleSpots(catalog, now).some(s => s.id === "movedShop"), true);
});
