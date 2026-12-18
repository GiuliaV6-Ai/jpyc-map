// お店一覧の取得とエッジキャッシュ。
// ブラウザは Firebase SDK の onSnapshot（Listen チャネル）で読む。
// REST の documents.list と documents:runQuery は、同じ公開ルールでも
// 429 Quota exceeded になり、地図は出るのに /area と /sitemap.xml だけ 503 になる。
// ここでは SDK と同じ Listen チャネルを1回開き、CURRENT まで揃った一覧だけを使う。
// 失敗（429 を含む）や、CURRENT の前に切れた一覧は「0件」にせず、キャッシュも上書きしない。
import { normCat } from "../../cat.js";
const PROJECT = "jpyc-map";
const APP_ID = "1:646375994562:web:788a65c8db02f91355b75b"; // config.js と同じ公開アプリID
const DATABASE = `projects/${PROJECT}/databases/(default)`;
const LISTEN = "https://firestore.googleapis.com/google.firestore.v1.Firestore/Listen/channel";
const LISTEN_MS = 12000;

// Firestore の無料枠（1日5万回の読み取り）を守るため、お店ページの元データは1時間使い回す
export const FRESH_MS = 60 * 60 * 1000;
export const STALE_MS = 24 * 60 * 60 * 1000;
// キャッシュに無いIDの再取得間隔。連続した見当たらないIDで Listen を連打しない。
export const REFRESH_COOLDOWN_MS = 10 * 60 * 1000;
export const PUBLIC_CACHE = "public, max-age=60, s-maxage=600, stale-while-revalidate=86400";
export const NO_STORE = "no-store";
export const CATALOG_PATH = "/__data/catalog-v1";

export const PREFS = ["北海道","青森県","岩手県","宮城県","秋田県","山形県","福島県","茨城県","栃木県","群馬県","埼玉県","千葉県","東京都","神奈川県","新潟県","富山県","石川県","福井県","山梨県","長野県","岐阜県","静岡県","愛知県","三重県","滋賀県","京都府","大阪府","兵庫県","奈良県","和歌山県","鳥取県","島根県","岡山県","広島県","山口県","徳島県","香川県","愛媛県","高知県","福岡県","佐賀県","長崎県","熊本県","大分県","宮崎県","鹿児島県","沖縄県"];
export const SLUG = ["hokkaido","aomori","iwate","miyagi","akita","yamagata","fukushima","ibaraki","tochigi","gunma","saitama","chiba","tokyo","kanagawa","niigata","toyama","ishikawa","fukui","yamanashi","nagano","gifu","shizuoka","aichi","mie","shiga","kyoto","osaka","hyogo","nara","wakayama","tottori","shimane","okayama","hiroshima","yamaguchi","tokushima","kagawa","ehime","kochi","fukuoka","saga","nagasaki","kumamoto","oita","miyazaki","kagoshima","okinawa"];
const CATN = { "飲食": "food", "カフェ・バー": "cafe", "小売・ショップ": "shop", "サービス": "svc", "医療・ヘルスケア": "med", "治療院・ボディケア": "care", "美容・サロン": "beauty", "宿泊・観光": "stay", "神社・お寺": "shrine", "その他": "other" };
const CAT_ORDER = ["food", "cafe", "shop", "svc", "med", "care", "beauty", "stay", "shrine", "other"];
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
    ig: String(fsVal(f.ig) || ""),
    xa: String(fsVal(f.xa) || ""),
  };
}
export function trialEnded(s, now) {
  return !!(s && s.tu > 0 && s.tu < now);
}
export function visibleSpots(catalog, now) {
  return ((catalog && catalog.spots) || []).filter(s => s && s.name && !trialEnded(s, now));
}
export function findSpot(catalog, id) {
  return ((catalog && catalog.spots) || []).find(s => s && s.id === id && s.name) || null;
}

function listenHeaders(jsonBody) {
  const h = {
    "x-goog-api-client": "gl-js/ fire/10.12.2",
    "x-firebase-gmpid": APP_ID,
  };
  if (jsonBody) h["content-type"] = "application/x-www-form-urlencoded";
  return h;
}
function zx() {
  return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
}
// Listen の本文は「文字数\nJSON」。長さは UTF-8 のバイト数ではなく、文字数。
function takeListenFrames(text, bag) {
  while (text.length) {
    const nl = text.indexOf("\n");
    if (nl < 0 || nl > 20) return text;
    const len = Number(text.slice(0, nl));
    if (!Number.isFinite(len) || len < 0) { text = text.slice(nl + 1); continue; }
    if (text.length < nl + 1 + len) return text;
    const frame = text.slice(nl + 1, nl + 1 + len);
    text = text.slice(nl + 1 + len);
    let j;
    try { j = JSON.parse(frame); } catch { bag.error = true; return text; }
    absorbListen(j, bag);
  }
  return text;
}
function absorbListen(node, bag) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) { for (const x of node) absorbListen(x, bag); return; }
  if (node.__sm__) bag.error = true;
  const ch = node.documentChange;
  if (ch && ch.document && ch.document.name) bag.docs.set(ch.document.name, ch.document);
  const del = node.documentDelete;
  if (del && typeof del.document === "string") bag.docs.delete(del.document);
  if (node.existenceFilter && typeof node.existenceFilter.count === "number") bag.filterCount = node.existenceFilter.count;
  const tc = node.targetChange;
  if (tc) {
    if (tc.targetChangeType === "CURRENT") bag.current = true;
    if (tc.targetChangeType === "REMOVE" && tc.cause) bag.error = true;
  }
}
async function listenCollection(fetchImpl, collectionId, parent) {
  const payload = {
    database: DATABASE,
    addTarget: {
      targetId: 2,
      query: {
        parent: parent || DATABASE + "/documents",
        structuredQuery: { from: [{ collectionId }] },
      },
    },
  };
  const openUrl = LISTEN + "?" + new URLSearchParams({
    database: DATABASE, VER: "8", CVER: "22",
    RID: String(100000 + Math.floor(Math.random() * 800000)),
    zx: zx(), t: "1", "X-HTTP-Session-Id": "gsessionid",
  });
  const body = "count=1&ofs=0&req0___data__=" + encodeURIComponent(JSON.stringify(payload));
  let opened;
  try {
    opened = await fetchImpl(openUrl, { method: "POST", headers: listenHeaders(true), body });
  } catch {
    return { ok: false, docs: [] };
  }
  if (!opened || !opened.ok) return { ok: false, status: opened && opened.status, docs: [] };
  let openText = "";
  try { openText = await opened.text(); } catch { return { ok: false, docs: [] }; }
  const sid = (openText.match(/\["c","([^"]+)"/) || [])[1];
  const gsession = opened.headers.get("x-http-session-id");
  if (!sid || !gsession) return { ok: false, docs: [] };
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), LISTEN_MS);
  const bag = { docs: new Map(), current: false, error: false, filterCount: null };
  try {
    const backUrl = LISTEN + "?" + new URLSearchParams({
      database: DATABASE, VER: "8", RID: "rpc", SID: sid, AID: "0", CI: "0",
      TYPE: "xmlhttp", zx: zx(), t: "1", gsessionid: gsession,
    });
    const back = await fetchImpl(backUrl, { headers: listenHeaders(false), signal: ac.signal });
    if (!back || !back.ok || !back.body) return { ok: false, status: back && back.status, docs: [] };
    const reader = back.body.getReader();
    const dec = new TextDecoder();
    let text = "";
    while (!bag.current && !bag.error) {
      const step = await reader.read();
      if (step.done) break;
      text += dec.decode(step.value, { stream: true });
      text = takeListenFrames(text, bag);
    }
  } catch {
    if (!bag.current) return { ok: false, docs: [] };
  } finally {
    clearTimeout(timer);
    try { ac.abort(); } catch { /* 読み終えたあとの切断 */ }
  }
  if (bag.error || !bag.current) return { ok: false, docs: [] };
  if (bag.filterCount != null && bag.filterCount !== bag.docs.size) return { ok: false, docs: [] };
  return { ok: true, docs: [...bag.docs.values()] };
}

async function fetchCollection(fetchImpl, col) {
  return listenCollection(fetchImpl, col, DATABASE + "/documents");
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

function refreshedRecently(at, now) {
  const age = now - at;
  return age >= 0 && age < REFRESH_COOLDOWN_MS;
}

// forceRefresh は鮮度（FRESH_MS）を無視して取り直す。
// ただし hit.at が REFRESH_COOLDOWN_MS より新しいときは再取得しない。
// 同時の取り直しは inflight で1本にまとめ、上流失敗時はキャッシュを上書きしない。
export async function loadCatalog({ cache, fetchImpl, origin, now, forceRefresh = false }) {
  const key = catalogRequest(origin);
  const hit = await cacheGet(cache, key);
  const useCache = hit && hit.body && (forceRefresh ? refreshedRecently(hit.at, now) : isFresh(hit.at, now));
  if (useCache) {
    return { ok: true, stale: false, catalog: hit.body, upstreamFailed: false, fromCache: true };
  }
  const run = async () => {
    const fetchFn = fetchImpl || globalThis.fetch;
    const [spots, online] = await Promise.all([
      fetchCollection(fetchFn, "spots"),
      fetchCollection(fetchFn, "online"),
    ]);
    if (!spots.ok || !online.ok) {
      if (hit && hit.body && isStaleOk(hit.at, now)) {
        return { ok: true, stale: true, catalog: hit.body, upstreamFailed: true, fromCache: true };
      }
      return { ok: false, stale: false, catalog: null, upstreamFailed: true, fromCache: false };
    }
    const catalog = {
      spots: spots.docs.map(parseSpot).filter(s => s.id && s.name),
      online: online.docs.map(parseOnline).filter(o => o.id && o.name && /^https:\/\//.test(o.url)),
      fetchedAt: now,
    };
    await cachePutJson(cache, key, catalog, now);
    return { ok: true, stale: false, catalog, upstreamFailed: false, fromCache: false };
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
    const got = await listenCollection(fetchFn, "reviews", `${DATABASE}/documents/spots/${id}`);
    if (got.ok) {
      const reviews = got.docs.map(d => (d && d.fields) || {});
      await cachePutJson(cache, key, reviews, now);
      return reviews;
    }
  } catch { /* 口コミが取れなくても紹介ページ自体は出す */ }
  if (hit && Array.isArray(hit.body)) return hit.body;
  return [];
}

const STATIC_PATHS = ["/", "/about", "/guide", "/for-shops", "/warikan", "/terms"];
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
    const c = CATN[normCat(s.cat)];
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

// ---- 地図アプリ用の一覧（そのままの形）。ログインしていない人の地図は、ここから読む。
// 地図を開くたびに Firestore を全件読むと無料枠（1日5万回）をすぐ使い切るため、エッジで15分使い回す。
export const RAW_PATH = "/__data/raw-v1";
export const RAW_FRESH_MS = 15 * 60 * 1000;
export function fsToJs(v) {
  if (v == null || typeof v !== "object") return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return Number(v.doubleValue);
  if ("booleanValue" in v) return !!v.booleanValue;
  if ("nullValue" in v) return null;
  if ("timestampValue" in v) { const t = Date.parse(v.timestampValue); return Number.isFinite(t) ? { __ts: t } : null; }
  if ("arrayValue" in v) return ((v.arrayValue && v.arrayValue.values) || []).map(fsToJs);
  if ("mapValue" in v) return fieldsToJs((v.mapValue && v.mapValue.fields) || {});
  if ("geoPointValue" in v) return { latitude: v.geoPointValue.latitude || 0, longitude: v.geoPointValue.longitude || 0 };
  if ("referenceValue" in v) return v.referenceValue;
  return null;
}
function fieldsToJs(fields) {
  const o = {};
  for (const k of Object.keys(fields || {})) o[k] = fsToJs(fields[k]);
  return o;
}
const rawInflight = new WeakMap();
export async function loadRawCatalog({ cache, fetchImpl, origin, now }) {
  const key = new Request(origin + RAW_PATH, { method: "GET" });
  const hit = await cacheGet(cache, key);
  const age = hit ? now - hit.at : Infinity;
  if (hit && hit.body && age >= 0 && age < RAW_FRESH_MS) return { ok: true, body: hit.body, at: hit.at };
  const run = async () => {
    const fetchFn = fetchImpl || globalThis.fetch;
    const [spots, online] = await Promise.all([fetchCollection(fetchFn, "spots"), fetchCollection(fetchFn, "online")]);
    if (!spots.ok || !online.ok) {
      if (hit && hit.body && isStaleOk(hit.at, now)) return { ok: true, body: hit.body, at: hit.at, stale: true };
      return { ok: false };
    }
    const conv = d => ({ ...fieldsToJs(d.fields || {}), id: docId(d) });
    const body = { spots: spots.docs.map(conv), online: online.docs.map(conv), at: now };
    await cachePutJson(cache, key, body, now);
    return { ok: true, body, at: now };
  };
  if (!cache) return run();
  let p = rawInflight.get(cache);
  if (!p) {
    p = run().finally(() => { if (rawInflight.get(cache) === p) rawInflight.delete(cache); });
    rawInflight.set(cache, p);
  }
  return p;
}
