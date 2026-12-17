// お店一覧の取得とエッジキャッシュ。
// Cloudflare Pages Functions はリクエストのたびに Firestore REST を叩いていた。
// 失敗（429 Quota exceeded を含む）を「0件」とみなすと、紹介ページは 404、
// 都道府県ページは noindex の 0件、サイトマップは静的URLだけになる。
// ここでは成功した一覧だけを caches.default に置き、失敗では上書きしない。
// 成功が一度も無いときは、リポジトリの登録用データを控えにする。
import { seedRecords } from "./seed.js";
const PROJECT = "jpyc-map";
const API_KEY = "AIzaSyDOamphq-_lkGh9LNguNAokmlKSW3XbGoY"; // 公開して問題ない値（config.js と同じ）
const FS = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;

export const FRESH_MS = 10 * 60 * 1000;
export const STALE_MS = 24 * 60 * 60 * 1000;
export const COOLDOWN_MS = 2 * 60 * 1000;
export const PUBLIC_CACHE = "public, max-age=60, s-maxage=600, stale-while-revalidate=86400";
export const NO_STORE = "no-store";
export const CATALOG_PATH = "/__data/catalog-v1";
const FAIL_PATH = "/__data/catalog-fail-v1";

export const PREFS = ["北海道","青森県","岩手県","宮城県","秋田県","山形県","福島県","茨城県","栃木県","群馬県","埼玉県","千葉県","東京都","神奈川県","新潟県","富山県","石川県","福井県","山梨県","長野県","岐阜県","静岡県","愛知県","三重県","滋賀県","京都府","大阪府","兵庫県","奈良県","和歌山県","鳥取県","島根県","岡山県","広島県","山口県","徳島県","香川県","愛媛県","高知県","福岡県","佐賀県","長崎県","熊本県","大分県","宮崎県","鹿児島県","沖縄県"];
export const SLUG = ["hokkaido","aomori","iwate","miyagi","akita","yamagata","fukushima","ibaraki","tochigi","gunma","saitama","chiba","tokyo","kanagawa","niigata","toyama","ishikawa","fukui","yamanashi","nagano","gifu","shizuoka","aichi","mie","shiga","kyoto","osaka","hyogo","nara","wakayama","tottori","shimane","okayama","hiroshima","yamaguchi","tokushima","kagawa","ehime","kochi","fukuoka","saga","nagasaki","kumamoto","oita","miyazaki","kagoshima","okinawa"];
const CATN = { "飲食": "food", "カフェ・バー": "cafe", "小売・ショップ": "shop", "サービス": "svc", "医療・ヘルスケア": "med", "治療院・ボディケア": "care", "美容・サロン": "beauty", "宿泊・観光": "stay", "神社・お寺": "shrine", "その他": "other" };
const CAT_ORDER = ["food", "cafe", "shop", "svc", "med", "care", "beauty", "stay", "shrine", "other"];
const SPOT_FIELDS = ["name","addr","cat","how","note","url","pref","hoursNote","open","close","closed","st","stNote","mobile","tags","payNet","wallets","ok","ng","okAt","ck","trialUntil","at","lat","lng","ov","oc","promo","promoUntil","ig","xa"];
const ONLINE_FIELDS = ["name","url","genre","note","payNet"];
const ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
const inflight = new WeakMap();

export function fsVal(f) {
  if (f == null || typeof f !== "object") return "";
  if (Object.prototype.hasOwnProperty.call(f, "stringValue")) return f.stringValue ?? "";
  if (Object.prototype.hasOwnProperty.call(f, "integerValue")) return f.integerValue;
  if (Object.prototype.hasOwnProperty.call(f, "doubleValue")) return f.doubleValue;
  if (Object.prototype.hasOwnProperty.call(f, "booleanValue")) return f.booleanValue;
  if (Object.prototype.hasOwnProperty.call(f, "timestampValue")) {
    const t = Date.parse(f.timestampValue);
    return Number.isFinite(t) ? t : "";
  }
  return "";
}
export function fsArr(f) {
  const vals = f && f.arrayValue && f.arrayValue.values;
  return Array.isArray(vals) ? vals.map(fsVal) : [];
}
function num(v) {
  const n = typeof v === "number" ? v : typeof v === "string" && v !== "" ? parseFloat(v) : NaN;
  return Number.isFinite(n) ? n : 0;
}
function timeOf(f) {
  if (!f || typeof f !== "object") return 0;
  if (typeof f.timestampValue === "string") {
    const t = Date.parse(f.timestampValue);
    return Number.isFinite(t) ? t : 0;
  }
  return num(fsVal(f));
}
function docId(doc) {
  return String(doc && doc.name || "").split("/").pop();
}

export function parseSpot(doc) {
  const f = (doc && doc.fields) || {};
  const ok = fsArr(f.ok);
  return {
    id: docId(doc),
    name: String(fsVal(f.name) || "").slice(0, 60),
    addr: String(fsVal(f.addr) || ""),
    cat: String(fsVal(f.cat) || ""),
    how: String(fsVal(f.how) || ""),
    note: String(fsVal(f.note) || ""),
    url: String(fsVal(f.url) || ""),
    pref: num(fsVal(f.pref)) | 0,
    hours: String(fsVal(f.hoursNote) || ""),
    open: String(fsVal(f.open) || ""),
    close: String(fsVal(f.close) || ""),
    closed: fsArr(f.closed).map(v => num(v) | 0),
    st: String(fsVal(f.st) || ""),
    stNote: String(fsVal(f.stNote) || ""),
    mobile: fsVal(f.mobile) === true,
    tags: String(fsVal(f.tags) || ""),
    nets: fsArr(f.payNet).map(v => String(v)),
    wallets: fsArr(f.wallets).map(v => String(v)),
    ok: ok.length,
    ng: fsArr(f.ng).length,
    okAt: ok.length ? timeOf(f.okAt) : 0,
    ck: num(fsVal(f.ck)),
    tu: timeOf(f.trialUntil),
    at: timeOf(f.at),
    lat: num(fsVal(f.lat)),
    lng: num(fsVal(f.lng)),
    ov: fsVal(f.ov) === true,
    oc: fsVal(f.oc) === true,
    promo: String(fsVal(f.promo) || ""),
    promoUntil: timeOf(f.promoUntil),
    ig: String(fsVal(f.ig) || ""),
    xa: String(fsVal(f.xa) || ""),
  };
}
export function parseOnline(doc) {
  const f = (doc && doc.fields) || {};
  return {
    id: docId(doc),
    name: String(fsVal(f.name) || ""),
    url: String(fsVal(f.url) || ""),
    genre: String(fsVal(f.genre) || ""),
    note: String(fsVal(f.note) || ""),
    nets: fsArr(f.payNet).map(v => String(v)),
  };
}
export function trialEnded(s, now) {
  return !!(s && s.tu > 0 && s.tu < now);
}
export function prefFromAddress(addr) {
  const s = String(addr || "");
  for (let i = 0; i < PREFS.length; i++) if (s.includes(PREFS[i])) return i + 1;
  for (let i = 0; i < PREFS.length; i++) {
    if (PREFS[i] === "北海道") continue;
    const short = PREFS[i].replace(/[都府県]$/, "");
    if (short && s.includes(short)) return i + 1;
  }
  return 0;
}
function trialFromUntil(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s || ""))) return 0;
  const t = Date.parse(String(s) + "T23:59:59+09:00");
  return Number.isFinite(t) ? t : 0;
}
function normalizeSpot(raw) {
  const s = raw || {};
  const id = ID_RE.test(String(s.id || "")) ? String(s.id) : "";
  const addr = String(s.addr || "");
  return {
    id, name: String(s.name || "").slice(0, 60), addr, cat: String(s.cat || ""), how: String(s.how || ""),
    note: String(s.note || ""), url: String(s.url || ""), pref: (s.pref | 0) || prefFromAddress(addr),
    hours: String(s.hours || ""), open: String(s.open || ""), close: String(s.close || ""),
    closed: Array.isArray(s.closed) ? s.closed : [], st: String(s.st || ""), stNote: String(s.stNote || ""),
    mobile: s.mobile === true, tags: String(s.tags || ""), nets: Array.isArray(s.nets) ? s.nets.map(String) : [],
    wallets: Array.isArray(s.wallets) ? s.wallets.map(String) : [], ok: s.ok | 0, ng: s.ng | 0,
    okAt: s.okAt | 0, ck: s.ck | 0, tu: s.tu | 0, at: s.at | 0, lat: +s.lat || 0, lng: +s.lng || 0,
    ov: s.ov === true, oc: s.oc === true, promo: String(s.promo || ""), promoUntil: s.promoUntil | 0,
    ig: String(s.ig || ""), xa: String(s.xa || ""),
  };
}
function normalizeOnline(raw) {
  const o = raw || {};
  return { id: ID_RE.test(String(o.id || "")) ? String(o.id) : "", name: String(o.name || ""), url: String(o.url || ""), genre: String(o.genre || ""), note: String(o.note || ""), nets: Array.isArray(o.nets) ? o.nets.map(String) : [] };
}
function normalizeCatalog(raw) {
  if (!raw) return null;
  return {
    spots: (raw.spots || []).map(normalizeSpot).filter(s => s.name),
    online: (raw.online || []).map(normalizeOnline).filter(o => o.name && /^https:\/\//.test(o.url)),
    source: raw.source || "",
    fetchedAt: raw.fetchedAt || 0,
  };
}
let bundled;
async function bundledSeed(origin) {
  if (bundled) return bundled;
  const { spots, online } = await seedRecords(origin);
  bundled = normalizeCatalog({
    source: "seed",
    spots: spots.map(it => ({ name: it.name, addr: it.addr, cat: it.cat, how: it.how, note: it.note, url: it.url, hours: it.hoursNote, tags: it.tags, nets: it.payNet, tu: trialFromUntil(it.until) })),
    online: online.map(it => ({ name: it.name, url: it.url, genre: it.genre, note: it.note, nets: it.payNet })),
  });
  return bundled;
}
// テストからだけ差し替える。null は控えなし、未設定は同梱データ。
let seedOverride;
export function useSeed(seed) { seedOverride = seed; }
async function resolveSeed(origin) {
  if (seedOverride === null) return null;
  if (seedOverride) return normalizeCatalog({ ...seedOverride, source: "seed" });
  return bundledSeed(origin);
}
export function visibleSpots(catalog, now) {
  return ((catalog && catalog.spots) || []).filter(s => s && s.name && !trialEnded(s, now));
}
export function findSpot(catalog, id) {
  return ((catalog && catalog.spots) || []).find(s => s && s.id === id && s.name) || null;
}

async function fetchCollection(fetchImpl, col, fields) {
  const out = [];
  let token = "";
  const mask = fields.map(f => "mask.fieldPaths=" + f).join("&");
  for (let i = 0; i < 8; i++) {
    const url = `${FS}/${col}?key=${API_KEY}&pageSize=300&${mask}${token ? "&pageToken=" + encodeURIComponent(token) : ""}`;
    let r;
    try {
      // cf.cacheEverything は付けない。429 を成功と同じ時間キャッシュすると、空の一覧が固定される。
      r = await fetchImpl(url, { method: "GET" });
    } catch {
      return { ok: false, docs: [] };
    }
    if (!r || !r.ok) return { ok: false, status: r && r.status, docs: [] };
    let j;
    try { j = await r.json(); } catch { return { ok: false, docs: [] }; }
    if (!j || j.error) return { ok: false, docs: [] };
    for (const d of j.documents || []) out.push(d);
    if (!j.nextPageToken) return { ok: true, docs: out };
    token = String(j.nextPageToken);
  }
  return { ok: true, docs: out };
}

function catalogRequest(origin) {
  return new Request(origin + CATALOG_PATH, { method: "GET" });
}
async function cacheGet(cache, request) {
  if (!cache) return null;
  try {
    const res = await cache.match(request);
    if (!res) return null;
    const at = +(res.headers.get("x-fetched-at") || 0);
    return { at, body: await res.json() };
  } catch {
    return null;
  }
}
async function cachePutJson(cache, request, body, now) {
  if (!cache) return;
  const res = new Response(JSON.stringify(body), {
    status: 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": PUBLIC_CACHE,
      "cdn-cache-control": "public, s-maxage=600, stale-while-revalidate=86400",
      "x-fetched-at": String(now),
    },
  });
  try { await cache.put(request, res); } catch { /* キャッシュ不能でも応答は返す */ }
}

function failRequest(origin) {
  return new Request(origin + FAIL_PATH, { method: "GET" });
}
function fromCacheBody(body, at, now, stale) {
  const seeded = body && body.source === "seed";
  return { ok: true, stale: stale || seeded, seeded, catalog: body, upstreamFailed: stale || seeded };
}
async function seedResult(origin) {
  const seeded = await resolveSeed(origin);
  if (seeded && (seeded.spots.length || seeded.online.length)) {
    return { ok: true, stale: true, seeded: true, catalog: seeded, upstreamFailed: true };
  }
  return { ok: false, stale: false, seeded: false, catalog: null, upstreamFailed: true };
}
export async function loadCatalog({ cache, fetchImpl, origin, now }) {
  const key = catalogRequest(origin);
  const hit = await cacheGet(cache, key);
  if (hit && hit.body && isFresh(hit.at, now)) return fromCacheBody(hit.body, hit.at, now, false);
  const run = async () => {
    const fail = await cacheGet(cache, failRequest(origin));
    const cooling = fail && now - fail.at >= 0 && now - fail.at < COOLDOWN_MS;
    if (cooling) {
      if (hit && hit.body && isStaleOk(hit.at, now)) return fromCacheBody(hit.body, hit.at, now, true);
      return seedResult(origin);
    }
    const fetchFn = fetchImpl || globalThis.fetch;
    const [spots, online] = await Promise.all([
      fetchCollection(fetchFn, "spots", SPOT_FIELDS),
      fetchCollection(fetchFn, "online", ONLINE_FIELDS),
    ]);
    if (!spots.ok || !online.ok) {
      await cachePutJson(cache, failRequest(origin), { failed: true }, now);
      if (hit && hit.body && isStaleOk(hit.at, now)) return fromCacheBody(hit.body, hit.at, now, true);
      const seeded = await seedResult(origin);
      if (seeded.ok) await cachePutJson(cache, key, { ...seeded.catalog, source: "seed", fetchedAt: now }, now);
      return seeded;
    }
    if (cache) { try { await cache.delete(failRequest(origin)); } catch { /* 消せなくても成功分は保存する */ } }
    const catalog = {
      spots: spots.docs.map(parseSpot).filter(s => s.id && s.name),
      online: online.docs.map(parseOnline).filter(o => o.id && o.name && /^https:\/\//.test(o.url)),
      source: "live",
      fetchedAt: now,
    };
    await cachePutJson(cache, key, catalog, now);
    return { ok: true, stale: false, seeded: false, catalog, upstreamFailed: false };
  };
  if (!cache) return run();
  let p = inflight.get(cache);
  if (!p) {
    p = run().finally(() => { if (inflight.get(cache) === p) inflight.delete(cache); });
    inflight.set(cache, p);
  }
  return p;
}

export async function loadReviews(id, { cache, fetchImpl, origin, now }) {
  const key = new Request(origin + "/__data/reviews-v1/" + encodeURIComponent(id), { method: "GET" });
  const hit = await cacheGet(cache, key);
  if (hit && Array.isArray(hit.body) && isFresh(hit.at, now)) return hit.body;
  try {
    const fetchFn = fetchImpl || globalThis.fetch;
    const r = await fetchFn(`${FS}/spots/${encodeURIComponent(id)}/reviews?key=${API_KEY}&pageSize=50`, { method: "GET" });
    if (r && r.ok) {
      const j = await r.json();
      if (j && !j.error) {
        const reviews = (j.documents || []).map(d => d.fields || {});
        await cachePutJson(cache, key, reviews, now);
        return reviews;
      }
    }
  } catch { /* 口コミが取れなくても紹介ページ自体は出す */ }
  if (hit && Array.isArray(hit.body)) return hit.body;
  return [];
}

const STATIC_PATHS = ["/", "/guide", "/for-shops", "/warikan", "/terms"];
export function sitemapPaths(catalog, now) {
  const spots = visibleSpots(catalog, now);
  const online = ((catalog && catalog.online) || []).filter(o => o && o.name && /^https:\/\//.test(o.url));
  const paths = [...STATIC_PATHS];
  if (spots.length) paths.push("/area");
  if (online.length) paths.push("/area/online");
  const prefs = new Set();
  const cats = new Set();
  for (const s of spots) {
    if (s.pref >= 1 && s.pref <= 47) prefs.add(s.pref);
    const c = CATN[s.cat];
    if (c) cats.add(c);
  }
  for (let i = 0; i < SLUG.length; i++) if (prefs.has(i + 1)) paths.push("/area/" + SLUG[i]);
  for (const c of CAT_ORDER) if (cats.has(c)) paths.push("/area/cat/" + c);
  for (const s of spots) {
    if (s.st === "移転" || !ID_RE.test(s.id)) continue;
    paths.push("/s/" + encodeURIComponent(s.id));
  }
  return paths;
}
export function sitemapXml(origin, paths) {
  const body = paths.map(p => `<url><loc>${origin}${p}</loc></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export function isFresh(at, now) {
  const age = now - at;
  return age >= 0 && age < FRESH_MS;
}
function isStaleOk(at, now) {
  const age = now - at;
  return age >= 0 && age < STALE_MS;
}
function edgeCacheOf() {
  const c = globalThis.caches;
  return c && c.default ? c.default : null;
}
async function readEdge(cache, key) {
  if (!cache) return null;
  try {
    const res = await cache.match(key);
    if (!res) return null;
    return { at: +(res.headers.get("x-cached-at") || 0), res };
  } catch {
    return null;
  }
}
async function storeEdge(cache, key, response, now) {
  const text = await response.clone().text();
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  headers.set("cache-control", PUBLIC_CACHE);
  headers.set("cdn-cache-control", "public, s-maxage=600, stale-while-revalidate=86400");
  headers.set("x-cached-at", String(now));
  const stored = new Response(text, { status: 200, headers });
  if (cache) {
    try { await cache.put(key, stored.clone()); } catch { /* 保存できなくても今回の応答は返す */ }
  }
  return stored;
}

// 成功した HTML だけをエッジに置く。上流失敗の 0件・503・地図への退避は保存しない。
// 失敗時に前回の成功応答が残っていれば、それを返す（壊れた 0件で上書きしない）。
export async function withEdgeCache(cache, url, now, render) {
  const box = cache || edgeCacheOf();
  const key = new Request(url, { method: "GET" });
  const hit = await readEdge(box, key);
  if (hit && isFresh(hit.at, now)) return hit.res;
  const out = await render();
  if (out && out.cacheable && out.response && out.response.status === 200) {
    return storeEdge(box, key, out.response, now);
  }
  if (out && out.failed && hit && isStaleOk(hit.at, now)) return hit.res;
  if (out && !out.failed && hit && box) {
    try { await box.delete(key); } catch { /* 消せなくても新しい応答を返す */ }
  }
  return out.response;
}
