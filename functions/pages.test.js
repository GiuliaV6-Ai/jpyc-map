import { test } from "node:test";
import assert from "node:assert/strict";
import { createSign, generateKeyPairSync } from "node:crypto";
import { onRequestGet as shopGet } from "./s/[id].js";
import { onRequestGet as areaGet } from "./area/[[path]].js";
import { onRequestGet as sitemapGet } from "./sitemap.xml.js";
import { CATALOG_PATH, FRESH_MS, REFRESH_COOLDOWN_MS, sitemapPaths, visibleSpots } from "./_lib/shops.js";
import { onRequestGet as checkLinks } from "./api/check-links.js";
import { clearAdminKeyCache } from "./_lib/admin-auth.js";
import { isPublicHttpUrl, classifyStatus, checkOne, collectTargets, parsePage } from "./_lib/links.js";

const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const publicJwk = publicKey.export({ format: "jwk" });
publicJwk.kid = "test-key";
publicJwk.alg = "RS256";
publicJwk.use = "sig";
function b64url(buf) { return Buffer.from(buf).toString("base64url"); }
function signToken(payload) {
  const h = b64url(JSON.stringify({ alg: "RS256", kid: "test-key", typ: "JWT" }));
  const p = b64url(JSON.stringify(payload));
  const data = h + "." + p;
  return data + "." + createSign("RSA-SHA256").update(data).sign(privateKey).toString("base64url");
}
function adminToken(sub = "adminUser1") {
  const now = Math.floor(Date.now() / 1000);
  return signToken({ aud: "jpyc-map", iss: "https://securetoken.google.com/jpyc-map", sub, iat: now, exp: now + 3600 });
}
function authed(path, token) {
  return new Request(ORIGIN + path, { headers: token ? { authorization: "Bearer " + token } : {} });
}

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
  try { await fn({ cache, clock }); }
  finally {
    globalThis.fetch = prev.fetch;
    globalThis.caches = prev.caches;
    Date.now = prev.now;
  }
}
function listenFrame(items) {
  const body = JSON.stringify(items);
  return `${body.length}\n${body}`;
}
function listenDocs(documents, { current = true } = {}) {
  const items = [[1, [{ targetChange: { targetChangeType: "ADD", targetIds: [2] } }]]];
  documents.forEach((d, i) => items.push([i + 2, [{ documentChange: { document: d, targetIds: [2] } }]]));
  if (current) items.push([documents.length + 2, [{ targetChange: { targetChangeType: "CURRENT", targetIds: [2] } }]]);
  return listenFrame(items);
}
function install(spots, online, reviews) {
  const calls = [];
  const jobs = new Map();
  let seq = 0;
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    const u = new URL(url);
    assert.equal(u.hostname, "firestore.googleapis.com");
    assert.equal(init && init.cf, undefined);
    assert.equal(u.pathname, "/google.firestore.v1.Firestore/Listen/channel");
    assert.equal(u.pathname.includes("/v1/"), false);
    if (init && init.method === "POST") {
      const raw = String(init.body || "");
      const msg = JSON.parse(decodeURIComponent(raw.split("req0___data__=")[1] || ""));
      const col = msg.addTarget.query.structuredQuery.from[0].collectionId;
      const parent = String(msg.addTarget.query.parent || "");
      const handler = col === "reviews" || parent.includes("/spots/") ? reviews : col === "online" ? online : spots;
      const res = await (handler ? handler(u) : json(200, { documents: [] }));
      if (!res.ok) return res;
      const body = await res.json();
      const sid = "s" + (++seq);
      jobs.set(sid, body);
      const hello = `[[0,["c","${sid}","",8]]]`;
      return new Response(`${hello.length}\n${hello}`, {
        status: 200,
        headers: { "x-http-session-id": "g" + sid, "content-type": "text/plain" },
      });
    }
    const job = jobs.get(u.searchParams.get("SID"));
    if (!job) return json(404, { error: { code: 404 } });
    const docs = job.documents || [];
    const current = !job.nextPageToken && job.current !== false;
    return new Response(listenDocs(docs, { current }), { status: 200, headers: { "content-type": "text/plain" } });
  };
  globalThis.fetch.calls = calls;
  return calls;
}
const allSpots = () => json(200, { documents: [cafe, shop] });
const allOnline = () => json(200, { documents: [net] });
const quota = () => json(429, quotaBody);
const newShop = doc("spots", "newSampleShop", {
  name: S("新規サンプル店"), addr: S("東京都サンプル区8-8"), cat: S("小売・ショップ"), how: S("店頭でQR"), pref: I(13), payNet: A(["Polygon"]),
});

function postedCollections(calls) {
  const cols = [];
  for (const c of calls) {
    if (!c.init || c.init.method !== "POST") continue;
    const raw = String(c.init.body || "");
    const part = raw.split("req0___data__=")[1];
    if (!part) continue;
    const msg = JSON.parse(decodeURIComponent(part));
    cols.push(msg.addTarget.query.structuredQuery.from[0].collectionId);
  }
  return cols;
}
async function seedCatalog(cache, at, spots) {
  const catalog = { fetchedAt: at, spots, online: [] };
  await cache.put(new Request(ORIGIN + CATALOG_PATH), new Response(JSON.stringify(catalog), {
    status: 200,
    headers: { "content-type": "application/json", "x-fetched-at": String(at) },
  }));
}
async function catalogBody(cache) {
  const stored = await cache.match(new Request(ORIGIN + CATALOG_PATH));
  return { at: stored.headers.get("x-fetched-at"), body: await stored.json() };
}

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
    install(quota, quota);
    const shopRes = await getShop("sampleCafe");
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

serial("a listen that closes before CURRENT is not cached as the whole catalog", async () => {
  await env(async () => {
    let phase = "bad";
    install(() => {
      if (phase === "bad") return json(200, { documents: [cafe], nextPageToken: "partial" });
      return json(200, { documents: [cafe, shop] });
    }, allOnline);
    const failed = await getArea("");
    assert.equal(failed.status, 503);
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

serial("a cached catalog miss refreshes and renders a newly registered shop", async () => {
  await env(async ({ cache, clock }) => {
    const age = REFRESH_COOLDOWN_MS + 1000;
    await seedCatalog(cache, clock.t - age, [{ id: "sampleCafe", name: "サンプル喫茶" }]);
    const calls = install(() => json(200, { documents: [cafe, newShop] }), allOnline);
    const res = await getShop("newSampleShop");
    const html = await res.text();
    assert.equal(res.status, 200);
    assert.match(html, /新規サンプル店/);
    assert.match(html, /property="og:title" content="新規サンプル店｜/);
    assert.match(html, /name="robots" content="index,follow"/);
    const cols = postedCollections(calls);
    assert.deepEqual(cols.filter(c => c === "spots"), ["spots"]);
    assert.deepEqual(cols.filter(c => c === "online"), ["online"]);
    const stored = await catalogBody(cache);
    assert.equal(stored.at, String(clock.t));
    assert.ok(stored.body.spots.some(s => s.id === "newSampleShop" && s.name === "新規サンプル店"));
    assert.ok(stored.body.spots.some(s => s.id === "sampleCafe"));
  });
});

serial("a cached miss of an unknown shop is a 404 only after one refresh", async () => {
  await env(async ({ cache, clock }) => {
    const age = REFRESH_COOLDOWN_MS + 1000;
    await seedCatalog(cache, clock.t - age, [{ id: "sampleCafe", name: "サンプル喫茶" }]);
    const calls = install(allSpots, allOnline);
    const missing = await getShop("missingShop");
    const html = await missing.text();
    assert.equal(missing.status, 404);
    assert.match(missing.headers.get("cache-control"), /no-store/);
    assert.match(html, /お店が見つかりませんでした/);
    assert.match(html, /noindex,follow/);
    const cols = postedCollections(calls);
    assert.deepEqual(cols.filter(c => c === "spots"), ["spots"]);
    assert.deepEqual(cols.filter(c => c === "online"), ["online"]);
    assert.equal(cols.includes("reviews"), false);
    const stored = await catalogBody(cache);
    assert.equal(stored.at, String(clock.t));
    assert.equal(stored.body.spots.some(s => s.id === "missingShop"), false);
    assert.equal(cache._map.has(ORIGIN + "/s/missingShop"), false);
  });
});

serial("repeated cached misses inside the refresh cooldown do not call Firestore again", async () => {
  await env(async ({ cache, clock }) => {
    assert.ok(REFRESH_COOLDOWN_MS >= 15_000 && REFRESH_COOLDOWN_MS <= 15 * 60_000);
    const age = REFRESH_COOLDOWN_MS + 1000;
    await seedCatalog(cache, clock.t - age, [{ id: "sampleCafe", name: "サンプル喫茶" }]);
    const calls = install(allSpots, allOnline);
    const first = await getShop("missingShop");
    assert.equal(first.status, 404);
    assert.match(first.headers.get("cache-control"), /no-store/);
    assert.deepEqual(postedCollections(calls).filter(c => c === "spots"), ["spots"]);

    clock.t += REFRESH_COOLDOWN_MS - 1;
    const again = await getShop("missingShop");
    assert.equal(again.status, 404);
    assert.match(again.headers.get("cache-control"), /no-store/);
    const other = await getShop("otherMissing");
    assert.equal(other.status, 404);
    assert.match(await other.text(), /お店が見つかりませんでした/);
    assert.deepEqual(postedCollections(calls).filter(c => c === "spots"), ["spots"]);
    assert.deepEqual(postedCollections(calls).filter(c => c === "online"), ["online"]);

    clock.t += 1;
    const later = await getShop("stillMissing");
    assert.equal(later.status, 404);
    assert.match(later.headers.get("cache-control"), /no-store/);
    assert.deepEqual(postedCollections(calls).filter(c => c === "spots"), ["spots", "spots"]);
  });
});

serial("concurrent cached misses share one catalog refresh", async () => {
  await env(async ({ cache, clock }) => {
    const age = REFRESH_COOLDOWN_MS + 1000;
    await seedCatalog(cache, clock.t - age, [{ id: "sampleCafe", name: "サンプル喫茶" }]);
    const calls = install(allSpots, allOnline);
    const [a, b] = await Promise.all([getShop("missingShop"), getShop("otherMissing")]);
    assert.equal(a.status, 404);
    assert.equal(b.status, 404);
    assert.match(a.headers.get("cache-control"), /no-store/);
    assert.match(b.headers.get("cache-control"), /no-store/);
    const cols = postedCollections(calls);
    assert.deepEqual(cols.filter(c => c === "spots"), ["spots"]);
    assert.deepEqual(cols.filter(c => c === "online"), ["online"]);
  });
});

serial("a cached catalog miss redirects to the map when the refresh fails", async () => {
  await env(async ({ cache, clock }) => {
    const age = REFRESH_COOLDOWN_MS + 1000;
    const seededAt = clock.t - age;
    await seedCatalog(cache, seededAt, [{ id: "sampleCafe", name: "サンプル喫茶" }]);
    const calls = install(quota, quota);
    const res = await getShop("newSampleShop");
    assert.equal(res.status, 302);
    assert.equal(res.headers.get("location"), ORIGIN + "/#spot-newSampleShop");
    assert.match(res.headers.get("cache-control"), /no-store/);
    assert.equal(res.status === 404, false);
    assert.equal(await res.text(), "");
    const cols = postedCollections(calls);
    assert.deepEqual(cols.filter(c => c === "spots"), ["spots"]);
    assert.deepEqual(cols.filter(c => c === "online"), ["online"]);
    const stored = await catalogBody(cache);
    assert.equal(stored.at, String(seededAt));
    assert.equal(stored.body.spots.some(s => s.id === "newSampleShop"), false);
    assert.equal(cache._map.has(ORIGIN + "/s/newSampleShop"), false);
  });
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

test("link classification and SSRF guards", () => {
  assert.equal(classifyStatus(200), "ok");
  assert.equal(classifyStatus(204), "ok");
  assert.equal(classifyStatus(302), "ok");
  assert.equal(classifyStatus(404), "broken");
  assert.equal(classifyStatus(410), "broken");
  assert.equal(classifyStatus(403), "warn");
  assert.equal(classifyStatus(429), "warn");
  assert.equal(classifyStatus(500), "warn");
  assert.equal(classifyStatus(503), "warn");
  for (const bad of [
    "http://127.0.0.1/secret",
    "http://127.0.0.1:80/",
    "http://10.1.2.3/",
    "http://192.168.0.5/",
    "http://172.16.0.1/",
    "http://169.254.169.254/latest/meta-data",
    "http://2130706433/",
    "http://0x7f000001/",
    "http://0177.0.0.1/",
    "http://[::1]/",
    "http://[::ffff:127.0.0.1]/",
    "http://localhost/admin",
    "http://metadata.google.internal/",
    "http://user:pass@example.com/",
    "file:///etc/passwd",
    "javascript:alert(1)",
    "http://example.local/",
  ]) assert.equal(isPublicHttpUrl(bad), false, bad);
  assert.equal(isPublicHttpUrl("https://example.com/cafe"), true);
  assert.equal(isPublicHttpUrl("http://8.8.8.8/"), true);
  const targets = collectTargets({
    spots: [
      { id: "sampleCafe", name: "サンプル喫茶", url: "https://example.com/cafe", xa: "samplecafe", ig: "not a handle", tu: 0 },
      { id: "endedTrial", name: "終了サンプル店", url: "https://example.com/gone", tu: 1 },
      { id: "badShop", name: "見本商店", url: "http://127.0.0.1/secret", xa: "bad handle", tu: 0 },
    ],
    online: [{ id: "demoNet", name: "デモネット店", url: "https://example.org/shop", ig: "demo.shop" }],
  }, 10);
  assert.deepEqual(targets.map(t => t.url), [
    "https://example.com/cafe",
    "https://x.com/samplecafe",
    "http://127.0.0.1/secret",
    "https://example.org/shop",
    "https://www.instagram.com/demo.shop/",
  ]);
  assert.equal(parsePage(new URLSearchParams("limit=99&offset=-4")).limit, 20);
  assert.equal(parsePage(new URLSearchParams("limit=99&offset=-4")).offset, 0);
  assert.equal(parsePage(new URLSearchParams("limit=5&offset=3")).limit, 5);
});

test("link check classifies status, falls back from HEAD, and does not fetch private hosts", async () => {
  const seen = [];
  const fetchImpl = async (url, init) => {
    seen.push(init.method + " " + url);
    const host = new URL(url).hostname;
    if (host === "127.0.0.1" || host === "169.254.169.254") throw new Error("must not fetch " + url);
    if (host === "example.com") return new Response("SECRET-BODY", { status: 200 });
    if (host === "example.org") return new Response("", { status: 404 });
    if (host === "x.com") return new Response("", { status: 403 });
    if (host === "slow.example") throw new DOMException("timeout", "TimeoutError");
    if (host === "down.example") throw new TypeError("getaddrinfo failed");
    if (host === "old.example" && init.method === "HEAD") return new Response("", { status: 405 });
    if (host === "old.example") return new Response("", { status: 200 });
    if (host === "go.example") return new Response("", { status: 302, headers: { location: "https://example.com/landed" } });
    if (host === "trap.example") return new Response("", { status: 302, headers: { location: "http://127.0.0.1/latest" } });
    return new Response("", { status: 500 });
  };
  assert.deepEqual(await checkOne("https://example.com/cafe", fetchImpl), { status: "ok", code: 200 });
  assert.equal(JSON.stringify(await checkOne("https://example.com/cafe", fetchImpl)).includes("SECRET-BODY"), false);
  assert.equal((await checkOne("https://example.org/missing", fetchImpl)).status, "broken");
  assert.equal((await checkOne("https://x.com/samplecafe", fetchImpl)).status, "warn");
  assert.equal((await checkOne("https://slow.example/", fetchImpl)).status, "warn");
  assert.equal((await checkOne("https://down.example/", fetchImpl)).status, "broken");
  assert.deepEqual(await checkOne("https://old.example/shop", fetchImpl), { status: "ok", code: 200 });
  assert.ok(seen.some(s => s.startsWith("HEAD https://old.example/")));
  assert.ok(seen.some(s => s.startsWith("GET https://old.example/")));
  assert.equal((await checkOne("https://go.example/hop", fetchImpl)).status, "ok");
  const blocked = await checkOne("https://trap.example/hop", fetchImpl);
  assert.equal(blocked.status, "broken");
  assert.equal(seen.some(s => s.includes("127.0.0.1")), false);
  assert.equal((await checkOne("http://169.254.169.254/latest", fetchImpl)).status, "broken");
  assert.equal(seen.some(s => s.includes("169.254.169.254")), false);
});

function shopFetch(seen) {
  return async (url, init) => {
    const u = String(url);
    seen.push(u);
    if (u.includes("securetoken@system.gserviceaccount.com")) {
      return new Response(JSON.stringify({ keys: [publicJwk] }), { status: 200, headers: { "content-type": "application/json" } });
    }
    if (u.includes("/documents/admins/")) {
      const id = decodeURIComponent(u.split("/admins/")[1].split("?")[0]);
      if (id === "adminUser1") {
        return new Response(JSON.stringify({ name: `projects/jpyc-map/databases/(default)/documents/admins/${id}`, fields: {} }), { status: 200 });
      }
      return new Response(JSON.stringify({ error: { code: 404 } }), { status: 404 });
    }
    assert.equal(new URL(u).hostname === "firestore.googleapis.com", false);
    const host = new URL(u).hostname;
    if (host === "127.0.0.1") throw new Error("private fetch");
    if (host === "example.org") return new Response("SECRET-BODY", { status: 404 });
    if (host === "x.com") return new Response("", { status: 403, headers: { "x-secret": "nope" } });
    return new Response("SECRET-BODY", { status: init && init.method === "HEAD" ? 200 : 200 });
  };
}
async function withCatalog(cache, clock) {
  const catalog = {
    fetchedAt: clock.t,
    spots: [
      { id: "sampleCafe", name: "サンプル喫茶", url: "https://example.com/cafe", xa: "samplecafe", ig: "", tu: 0 },
      { id: "badShop", name: "見本商店", url: "http://127.0.0.1/secret", xa: "", ig: "", tu: 0 },
    ],
    online: [{ id: "demoNet", name: "デモネット店", url: "https://example.org/shop" }],
  };
  await cache.put(new Request(ORIGIN + CATALOG_PATH), new Response(JSON.stringify(catalog), {
    headers: { "x-fetched-at": String(clock.t), "content-type": "application/json" },
  }));
}

serial("check-links rejects callers who are not signed-in admins", async () => {
  await env(async ({ cache, clock }) => {
    clearAdminKeyCache();
    await withCatalog(cache, clock);
    const seen = [];
    globalThis.fetch = shopFetch(seen);
    const anon = await checkLinks({ request: new Request(ORIGIN + "/api/check-links?limit=2") });
    assert.equal(anon.status, 401);
    assert.equal((await anon.json()).error, "auth");
    assert.equal(anon.headers.get("cache-control"), "no-store");
    const junk = await checkLinks({ request: authed("/api/check-links?limit=2", "not-a-token") });
    assert.equal(junk.status, 401);
    const visitor = await checkLinks({ request: authed("/api/check-links?limit=2", adminToken("visitor1")) });
    assert.equal(visitor.status, 403);
    assert.equal((await visitor.json()).error, "forbidden");
    assert.equal(seen.some(u => u.startsWith("https://example.com/") || u.includes("127.0.0.1")), false);
  });
});

serial("check-links pages catalog URLs for an admin and caches the batch", async () => {
  await env(async ({ cache, clock }) => {
    clearAdminKeyCache();
    await withCatalog(cache, clock);
    const seen = [];
    globalThis.fetch = shopFetch(seen);
    const token = adminToken();
    const first = await checkLinks({ request: authed("/api/check-links?limit=2&url=http://169.254.169.254/latest", token) });
    assert.equal(first.status, 200);
    assert.equal(first.headers.get("cache-control"), "private, max-age=300");
    const body = await first.json();
    assert.equal(body.total, 4);
    assert.equal(body.results.length, 2);
    assert.equal(body.next, 2);
    assert.equal(body.results[0].status, "ok");
    assert.equal(body.results[1].status, "warn");
    assert.equal(JSON.stringify(body).includes("SECRET-BODY"), false);
    assert.equal(JSON.stringify(body).includes("169.254.169.254"), false);
    const shopsBefore = seen.filter(u => u.startsWith("https://example.com/") || u.startsWith("https://x.com/") || u.startsWith("https://example.org/")).length;
    const again = await checkLinks({ request: authed("/api/check-links?limit=2", token) });
    assert.equal(again.status, 200);
    const againBody = await again.json();
    assert.equal(againBody.results.length, 2);
    const shopsAfter = seen.filter(u => u.startsWith("https://example.com/") || u.startsWith("https://x.com/") || u.startsWith("https://example.org/")).length;
    assert.equal(shopsAfter, shopsBefore);
    const blocked = await checkLinks({ request: new Request(ORIGIN + "/api/check-links?limit=2") });
    assert.equal(blocked.status, 401);
    const second = await checkLinks({ request: authed("/api/check-links?offset=2&limit=20", token) });
    const rest = await second.json();
    assert.equal(rest.next, null);
    assert.equal(rest.results[0].status, "broken");
    assert.equal(rest.results[0].url, "http://127.0.0.1/secret");
    assert.equal(rest.results[1].status, "broken");
    assert.equal(rest.summary.broken, 2);
    assert.equal(seen.some(u => u.includes("127.0.0.1") || u.includes("169.254.169.254")), false);
    assert.equal(seen.some(u => u.startsWith("https://example.com/")), true);
  });
});

serial("a raw category uses the same normalized label in the pill and the detail", async () => {
  await env(async () => {
    const raw = doc("spots", "sampleMart", {
      name: S("テスト物販店"), addr: S("東京都サンプル区9-9"), cat: S("物販"), how: S("その他"), pref: I(13),
    });
    install(() => json(200, { documents: [raw] }), () => json(200, { documents: [] }));
    const html = await (await getShop("sampleMart")).text();
    assert.match(html, /class="catPill">小売・ショップ</);
    assert.match(html, /<dt>カテゴリ<\/dt><dd>小売・ショップ<\/dd>/);
    assert.doesNotMatch(html, /class="catPill">その他</);
    const shopPage = await (await getArea("cat/shop")).text();
    assert.match(shopPage, /テスト物販店/);
    assert.match(shopPage, />小売・ショップ</);
    const other = await (await getArea("cat/other")).text();
    assert.doesNotMatch(other, /テスト物販店/);
  });
});
