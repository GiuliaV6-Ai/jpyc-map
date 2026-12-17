// 管理用のリンク確認。FirebaseのIDトークンを公開鍵で確かめ、admins/{uid} が読める人だけ通す。
const PROJECT = "jpyc-map";
const JWKS_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const FS = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const UID_RE = /^[A-Za-z0-9_:-]{1,128}$/;
const enc = new TextEncoder();

let jwksCache = { exp: 0, keys: [] };
export function clearAdminKeyCache() { jwksCache = { exp: 0, keys: [] }; }

function b64dec(s) {
  const pad = "===".slice((s.length + 3) % 4);
  const bin = atob(String(s).replace(/-/g, "+").replace(/_/g, "/") + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function bearer(request) {
  const h = request.headers.get("authorization") || "";
  const m = /^Bearer\s+(\S+)$/i.exec(h);
  if (!m) return "";
  const token = m[1];
  if (token.length < 20 || token.length > 8192 || token.split(".").length !== 3) return "";
  return token;
}
async function loadKeys(fetchImpl) {
  const now = Date.now();
  if (jwksCache.keys.length && jwksCache.exp > now) return jwksCache.keys;
  const res = await fetchImpl(JWKS_URL, { cf: { cacheTtl: 3600, cacheEverything: true } });
  if (!res || !res.ok) return null;
  const body = await res.json();
  const keys = body && Array.isArray(body.keys) ? body.keys : [];
  if (!keys.length) return null;
  jwksCache = { exp: now + 3600 * 1000, keys };
  return keys;
}
export async function verifyFirebaseIdToken(token, fetchImpl) {
  let h, p, sig, hd, pl;
  try {
    [h, p, sig] = String(token || "").split(".");
    if (!h || !p || !sig) return "";
    hd = JSON.parse(new TextDecoder().decode(b64dec(h)));
    pl = JSON.parse(new TextDecoder().decode(b64dec(p)));
  } catch {
    return "";
  }
  const now = Math.floor(Date.now() / 1000);
  if (hd.alg !== "RS256" || !hd.kid || pl.aud !== PROJECT || pl.iss !== "https://securetoken.google.com/" + PROJECT) return "";
  if (!(pl.exp > now) || !(pl.iat <= now + 60) || typeof pl.sub !== "string" || !UID_RE.test(pl.sub)) return "";
  try {
    const keys = await loadKeys(fetchImpl);
    if (!keys) return null;
    const jwk = keys.find(k => k && k.kid === hd.kid);
    if (!jwk) return "";
    const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64dec(sig), enc.encode(h + "." + p));
    return ok ? pl.sub : "";
  } catch {
    return null;
  }
}
async function lookupAdmin(uid, token, fetchImpl) {
  const res = await fetchImpl(`${FS}/admins/${encodeURIComponent(uid)}`, {
    headers: { authorization: "Bearer " + token },
    redirect: "manual",
  });
  if (!res) return null;
  if (res.status === 200) {
    const body = await res.json().catch(() => null);
    const name = body && typeof body.name === "string" ? body.name : "";
    return name.endsWith("/admins/" + uid) ? true : false;
  }
  if (res.status === 401 || res.status === 403 || res.status === 404) return false;
  return null;
}
export async function requireAdmin(request, fetchImpl = globalThis.fetch) {
  const token = bearer(request);
  if (!token) return { ok: false, status: 401, error: "auth" };
  let uid = "";
  try { uid = await verifyFirebaseIdToken(token, fetchImpl); }
  catch { return { ok: false, status: 503, error: "auth" }; }
  if (uid == null) return { ok: false, status: 503, error: "auth" };
  if (!uid) return { ok: false, status: 401, error: "auth" };
  let admin = null;
  try { admin = await lookupAdmin(uid, token, fetchImpl); }
  catch { admin = null; }
  if (admin === true) return { ok: true, uid };
  if (admin === false) return { ok: false, status: 403, error: "forbidden" };
  return { ok: false, status: 503, error: "auth" };
}
