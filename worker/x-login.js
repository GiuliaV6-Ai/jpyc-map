// JPYCツカエルMAP の「Xでログイン」中継（Cloudflare Workers）
//
// 流れ: サイト → /login → X の認可画面 → /callback → X API で本人確認
//       → Firebase のカスタムトークンを発行 → サイトへ戻る（#xt=トークン）
//
// ウォレット: サイト → /wallet/nonce → ウォレットで署名 → /wallet/verify で署名者のアドレスを確認
//       → Firebase のカスタムトークンを発行
//
// 必要な環境変数（Cloudflare の Settings → Variables and Secrets で「Secret」として登録）
//   X_CLIENT_ID      X アプリの OAuth 2.0 Client ID
//   X_CLIENT_SECRET  X アプリの OAuth 2.0 Client Secret
//   FB_SERVICE_ACCOUNT  Firebase の秘密鍵ファイル（JSON）の中身をまるごと
//   NONCE_KEY        ウォレットログイン用の合言葉（ランダムな長い文字列）

import { secp256k1 } from "@noble/curves/secp256k1";
import { keccak_256 } from "@noble/hashes/sha3";

// ログインを受け付けるサイト（ここに無い場所からは使えません）
const SITES = {
  "https://giuliav6-ai.github.io": "https://giuliav6-ai.github.io/jpyc-map/",
  "https://jpyc-map.pages.dev": "https://jpyc-map.pages.dev/",
};
const DEFAULT_ORIGIN = "https://jpyc-map.pages.dev";
const siteOf = (origin) => (Object.prototype.hasOwnProperty.call(SITES, origin) ? origin : null);

export default {
  // 毎日 3:00（日本時間）に自動バックアップ
  // 15分ごと: 新しいお店を見て、見守り中の人に通知（Web Push）
  async scheduled(event, env, ctx) {
    if (event.cron === "0 18 * * *") ctx.waitUntil(backup(env).catch((e) => console.log("backup", e && e.message)));
    else ctx.waitUntil(pushCheck(env).catch((e) => console.log("push", e && e.message)));
  },
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    try {
      // 今日のバックアップがまだなら取る（1日1回まで。中身は返さず件数だけ）
      if (url.pathname === "/backup/run") return json(await backupOnce(env));
      // 最新のバックアップの日時と件数だけ（中身は出さない）
      if (url.pathname === "/backup/last") return cors(json(JSON.parse((await env.STATE.get("backup:last")) || "{}")), siteOf(req.headers.get("Origin") || ""));
      if (url.pathname === "/status") return cors(json({ x: (await xPaused(env)) ? "paused" : "ok" }), siteOf(req.headers.get("Origin") || ""));
      if (url.pathname === "/news") return cors(await news(env), siteOf(req.headers.get("Origin") || ""));
      if (url.pathname === "/login") return await login(url, env);
      if (url.pathname === "/callback") return await callback(req, url, env);
      if (url.pathname.startsWith("/push/")) {
        const origin = siteOf(req.headers.get("Origin") || "");
        if (req.method === "OPTIONS") return cors(new Response(null, { status: 204 }), origin);
        return cors(await pushApi(url.pathname, req, env, ctx), origin);
      }
      if (url.pathname.startsWith("/wallet/")) {
        const origin = siteOf(req.headers.get("Origin") || "");
        if (req.method === "OPTIONS") return cors(new Response(null, { status: 204 }), origin);
        if (url.pathname === "/wallet/nonce") return cors(await walletNonce(env), origin);
        if (url.pathname === "/wallet/verify" && req.method === "POST") {
          if (!origin) return json({ error: "origin" }, 403);
          return cors(await walletVerify(req, env, origin), origin);
        }
        return cors(json({ error: "not_found" }, 404), origin);
      }
      return new Response("JPYC TsukaeruMAP login relay", { headers: { "content-type": "text/plain; charset=utf-8" } });
    } catch (e) {
      console.log("error", e && e.stack || e);
      return back("error=server");
    }
  },
};

const enc = new TextEncoder();
const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64urlStr = (s) => b64url(enc.encode(s));
const back = (hash, origin = DEFAULT_ORIGIN) => new Response(null, {
  status: 302,
  headers: {
    Location: SITES[origin] + "#" + hash,
    "Set-Cookie": "xl=; Path=/callback; HttpOnly; Secure; SameSite=Lax; Max-Age=0",
    "Cache-Control": "no-store",
  },
});

// ---- JPYCニュース（JPYC株式会社の PR TIMES の新着。見出し・日付・リンクだけ）----
// 30分に1回だけ取りに行き、Workers KV に置いておく（無料枠の範囲）
const NEWS_RSS = "https://prtimes.jp/companyrdf.php?company_id=54018";
const unxml = (t) => String(t || "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&amp;/g, "&").replace(/<[^>]*>/g, "").trim();
export function parseNews(xml) {
  const out = [];
  for (const m of String(xml).matchAll(/<item[\s>][\s\S]*?<\/item>/g)) {
    const it = m[0];
    const t = unxml((it.match(/<title>([\s\S]*?)<\/title>/) || [])[1]).slice(0, 140);
    const u = unxml((it.match(/<link>([\s\S]*?)<\/link>/) || [])[1]);
    const d = Date.parse(unxml((it.match(/<dc:date>([\s\S]*?)<\/dc:date>|<pubDate>([\s\S]*?)<\/pubDate>/) || []).slice(1).find(Boolean)));
    if (t && /^https:\/\/prtimes\.jp\//.test(u) && d) out.push({ t, u, d });
    if (out.length >= 12) break;
  }
  return out;
}
async function news(env) {
  const hdr = { "content-type": "application/json", "Cache-Control": "public, max-age=600" };
  try { const c = env.STATE && (await env.STATE.get("news")); if (c) return new Response(c, { headers: hdr }); } catch {}
  let items = [];
  try {
    const r = await fetch(NEWS_RSS, { headers: { "User-Agent": "JPYC-TsukaeruMAP/1.0 (+https://jpyc-map.pages.dev/)" } });
    if (r.ok) items = parseNews(await r.text());
  } catch (e) { console.log("news", e && e.message); }
  const body = JSON.stringify({ items, at: Date.now() });
  if (items.length) { try { if (env.STATE) await env.STATE.put("news", body, { expirationTtl: 1800 }); } catch {} }
  return new Response(body, { headers: hdr });
}

// ---- Xログインの自動休止（無料クレジットが尽きた・使いすぎ防止の上限に達したとき）----
// 休止中は X に問い合わせないので、料金は一切かかりません。3時間たつと自動でもう一度試します。
const PAUSE_TTL = 3 * 3600;
async function xPaused(env) { try { return !!(env.STATE && (await env.STATE.get("x_paused"))); } catch { return false; } }
async function pauseX(env, why) { try { if (env.STATE) await env.STATE.put("x_paused", why, { expirationTtl: PAUSE_TTL }); } catch {} }
const outOfCredit = (status, body) => status === 402 || /credit|UsageCapExceeded|spend|billing|payment/i.test(body || "");

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", "Cache-Control": "no-store" } });
function cors(res, origin) {
  if (origin) res.headers.set("Access-Control-Allow-Origin", origin);
  res.headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.headers.set("Access-Control-Allow-Headers", "content-type");
  res.headers.set("Vary", "Origin");
  return res;
}
async function hmac(env, text) {
  const k = await crypto.subtle.importKey("raw", enc.encode(env.NONCE_KEY), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", k, enc.encode(text)));
}

// ---- ウォレットでログイン（Sign-In with Ethereum 形式の署名）----
async function walletNonce(env) {
  const nonce = b64url(crypto.getRandomValues(new Uint8Array(12))).replace(/[-_]/g, "x");
  const issuedAt = new Date().toISOString();
  const exp = Date.now() + 5 * 60 * 1000;
  return json({ nonce, issuedAt, exp, mac: await hmac(env, nonce + "|" + issuedAt + "|" + exp) });
}
export function walletMessage(address, nonce, issuedAt, origin = DEFAULT_ORIGIN) {
  const DOMAIN = new URL(origin).host, SITE = SITES[origin];
  return `${DOMAIN} wants you to sign in with your Ethereum account:\n${address}\n\nJPYCツカエルMAP にログインします（ガス代はかかりません）\n\nURI: ${SITE}\nVersion: 1\nChain ID: 1\nNonce: ${nonce}\nIssued At: ${issuedAt}`;
}
export function recoverAddress(message, signature) {
  const msg = enc.encode(message);
  const prefix = enc.encode("\x19Ethereum Signed Message:\n" + msg.length);
  const all = new Uint8Array(prefix.length + msg.length);
  all.set(prefix); all.set(msg, prefix.length);
  const hash = keccak_256(all);
  const hex = signature.replace(/^0x/, "");
  if (!/^[0-9a-fA-F]{130}$/.test(hex)) throw new Error("bad signature");
  let v = parseInt(hex.slice(128, 130), 16);
  if (v >= 27) v -= 27;
  const sig = secp256k1.Signature.fromCompact(hex.slice(0, 128)).addRecoveryBit(v);
  const pub = sig.recoverPublicKey(hash).toRawBytes(false);
  const addr = keccak_256(pub.slice(1)).slice(-20);
  return "0x" + [...addr].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function walletVerify(req, env, origin) {
  let b; try { b = await req.json(); } catch { return json({ error: "bad_request" }, 400); }
  const { address, signature, nonce, issuedAt, exp, mac } = b || {};
  if (typeof address !== "string" || !/^0x[0-9a-fA-F]{40}$/.test(address)) return json({ error: "address" }, 400);
  if (typeof exp !== "number" || exp < Date.now()) return json({ error: "expired" }, 400);
  if (mac !== await hmac(env, nonce + "|" + issuedAt + "|" + exp)) return json({ error: "nonce" }, 400);
  let who;
  try { who = recoverAddress(walletMessage(address, nonce, issuedAt, origin), String(signature || "")); } catch { return json({ error: "signature" }, 400); }
  if (who !== address.toLowerCase()) return json({ error: "signature" }, 400);
  const token = await firebaseCustomToken(env, "w_" + who, { wa: who });
  return json({ token });
}

async function login(url, env) {
  const origin = siteOf(url.searchParams.get("site") || "") || DEFAULT_ORIGIN;
  if (await xPaused(env)) return back("error=paused", origin);
  const si = Object.keys(SITES).indexOf(origin);
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const challenge = b64url(await crypto.subtle.digest("SHA-256", enc.encode(verifier)));
  const state = b64url(crypto.getRandomValues(new Uint8Array(16)));
  const a = new URL("https://x.com/i/oauth2/authorize");
  a.search = new URLSearchParams({
    response_type: "code",
    client_id: env.X_CLIENT_ID,
    redirect_uri: url.origin + "/callback",
    scope: "users.read tweet.read",
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
  }).toString();
  return new Response(null, {
    status: 302,
    headers: {
      Location: a.toString(),
      "Set-Cookie": `xl=${state}.${verifier}.${si}; Path=/callback; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
      "Cache-Control": "no-store",
    },
  });
}

async function callback(req, url, env) {
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const m = (req.headers.get("Cookie") || "").match(/(?:^|;\s*)xl=([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)(?:\.(\d+))?/);
  const origin = (m && Object.keys(SITES)[+m[3]]) || DEFAULT_ORIGIN;
  if (url.searchParams.get("error")) return back("error=denied", origin);
  if (!code || !state || !m || m[1] !== state) return back("error=state", origin);
  const verifier = m[2];

  // 認可コード → アクセストークン
  const tr = await fetch("https://api.x.com/2/oauth2/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: "Basic " + btoa(env.X_CLIENT_ID + ":" + env.X_CLIENT_SECRET),
    },
    body: new URLSearchParams({
      code,
      grant_type: "authorization_code",
      redirect_uri: url.origin + "/callback",
      code_verifier: verifier,
      client_id: env.X_CLIENT_ID,
    }),
  });
  if (!tr.ok) { const t = await tr.text(); console.log("token", tr.status, t); if (outOfCredit(tr.status, t)) { await pauseX(env, "token " + tr.status); return back("error=paused", origin); } return back("error=token", origin); }
  const { access_token } = await tr.json();

  // 本人確認（X のユーザーID・ユーザー名）
  const ur = await fetch("https://api.x.com/2/users/me", { headers: { Authorization: "Bearer " + access_token } });
  if (!ur.ok) { const t = await ur.text(); console.log("me", ur.status, t); if (outOfCredit(ur.status, t)) { await pauseX(env, "me " + ur.status); return back("error=paused", origin); } return back("error=me", origin); }
  const { data } = await ur.json();
  if (!data || !/^\d+$/.test(data.id)) return back("error=me", origin);

  // 使い終わったアクセストークンは失効させる
  fetch("https://api.x.com/2/oauth2/revoke", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: "Basic " + btoa(env.X_CLIENT_ID + ":" + env.X_CLIENT_SECRET),
    },
    body: new URLSearchParams({ token: access_token, token_type_hint: "access_token" }),
  }).catch(() => {});

  const token = await firebaseCustomToken(env, "x_" + data.id, {
    xid: data.id,
    xh: String(data.username || "").slice(0, 15),
    xn: String(data.name || data.username || "").slice(0, 50),
  });
  return back("xt=" + token, origin);
}

// 秘密鍵ファイルの中身を読む（貼り付け時に改行や先頭の { が欠けても読めるように）
function readServiceAccount(raw) {
  try { const j = JSON.parse(raw); if (j.client_email && j.private_key) return j; } catch {}
  const email = (raw.match(/"client_email"\s*:\s*"([^"]+)"/) || [])[1];
  const key = (raw.match(/"private_key"\s*:\s*"([^"]+)"/) || [])[1];
  if (!email || !key) throw new Error("FB_SERVICE_ACCOUNT is not readable");
  return { client_email: email, private_key: key };
}

// Firebase カスタムトークン（RS256 の JWT）を作る
// ---- 自動バックアップ（Firestore → Workers KV に30日分）----
// 1対1メッセージとグループは個人のやりとりなので含めない
const PROJECT = "jpyc-map";
const FS = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const BACKUP_COLS = ["spots", "online", "chat", "users", "admins", "reports", "contact"];
const BACKUP_DAYS = 30;
async function signJwt(env, payload) {
  const sa = readServiceAccount(env.FB_SERVICE_ACCOUNT);
  const input = b64urlStr(JSON.stringify({ alg: "RS256", typ: "JWT" })) + "." + b64urlStr(JSON.stringify({ iss: sa.client_email, ...payload }));
  const pem = sa.private_key.replace(/\\n/g, "\n").replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  return input + "." + b64url(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, enc.encode(input)));
}
async function googleToken(env) {
  const now = Math.floor(Date.now() / 1000);
  const assertion = await signJwt(env, { scope: "https://www.googleapis.com/auth/datastore", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 });
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
    body: "grant_type=" + encodeURIComponent("urn:ietf:params:oauth:grant-type:jwt-bearer") + "&assertion=" + assertion });
  const j = await r.json();
  if (!j.access_token) throw new Error("token " + r.status);
  return j.access_token;
}
async function listCol(tok, col) {
  const out = []; let page = "";
  for (let i = 0; i < 100; i++) {
    const r = await fetch(`${FS}/${col}?pageSize=300${page ? "&pageToken=" + encodeURIComponent(page) : ""}`, { headers: { authorization: "Bearer " + tok } });
    if (!r.ok) throw new Error(col + " " + r.status);
    const j = await r.json(); out.push(...(j.documents || []));
    if (!j.nextPageToken) break; page = j.nextPageToken;
  }
  return out;
}
async function listGroup(tok, id) {
  const r = await fetch(`${FS}:runQuery`, { method: "POST", headers: { authorization: "Bearer " + tok, "content-type": "application/json" },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: id, allDescendants: true }] } }) });
  if (!r.ok) throw new Error(id + " " + r.status);
  return (await r.json()).map((x) => x.document).filter(Boolean);
}
const jstDate = (t = Date.now()) => new Date(t + 9 * 3600e3).toISOString().slice(0, 10);
async function backup(env) {
  if (!env.STATE) throw new Error("no KV");
  const tok = await googleToken(env);
  const data = { at: Date.now(), project: PROJECT };
  for (const c of BACKUP_COLS) data[c] = await listCol(tok, c);
  data.comments = await listGroup(tok, "comments");
  const counts = Object.fromEntries([...BACKUP_COLS, "comments"].map((c) => [c, data[c].length]));
  const day = jstDate();
  await env.STATE.put("backup:" + day, JSON.stringify(data), { expirationTtl: BACKUP_DAYS * 86400 + 3600 });
  await env.STATE.put("backup:last", JSON.stringify({ day, at: data.at, counts }));
  return { day, counts };
}
async function backupOnce(env) {
  try { const last = JSON.parse((await env.STATE.get("backup:last")) || "null"); if (last && last.day === jstDate()) return { ok: true, already: true, ...last }; } catch {}
  try { return { ok: true, ...(await backup(env)) }; } catch (e) { console.log("backup", e && e.message); return { ok: false, error: String(e && e.message || e) }; }
}

async function firebaseCustomToken(env, uid, claims) {
  const sa = readServiceAccount(env.FB_SERVICE_ACCOUNT);
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "RS256", typ: "JWT" };
  const payload = {
    iss: sa.client_email,
    sub: sa.client_email,
    aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit",
    iat: now,
    exp: now + 3600,
    uid,
    claims,
  };
  const input = b64urlStr(JSON.stringify(header)) + "." + b64urlStr(JSON.stringify(payload));
  const pem = sa.private_key.replace(/\\n/g, "\n").replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, enc.encode(input));
  return input + "." + b64url(sig);
}

// ---- 新着のお知らせ（Web Push）----
// 見守る都道府県を選んだ人のスマホに、新しいお店ができたら通知する。
// iPhoneに届いた通知は Apple Watch にも出る。
// 通知の中身は送らず（空のプッシュ）、受け取った側が /push/msg で取りに来る。
// 鍵（VAPID）は初回に作って KV に置く。秘密の値を手で登録する必要はない。
const PUSH_HOSTS = ["fcm.googleapis.com", "push.services.mozilla.com", "push.apple.com", "notify.windows.com"];
const PUSH_MAX_SUBS = 5000;
const okEndpoint = (e) => { try { const u = new URL(e); return u.protocol === "https:" && PUSH_HOSTS.some((h) => u.hostname === h || u.hostname.endsWith("." + h)); } catch { return false; } };
async function subId(endpoint) { return [...new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(endpoint)))].slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join(""); }
async function vapidKeys(env) {
  const got = await env.STATE.get("push:vapid");
  if (got) return JSON.parse(got);
  const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const k = { priv: await crypto.subtle.exportKey("jwk", kp.privateKey), pub: b64url(await crypto.subtle.exportKey("raw", kp.publicKey)) };
  await env.STATE.put("push:vapid", JSON.stringify(k));
  return JSON.parse((await env.STATE.get("push:vapid")) || JSON.stringify(k));
}
export async function vapidAuth(endpoint, vk, now = Math.floor(Date.now() / 1000)) {
  const input = b64urlStr(JSON.stringify({ typ: "JWT", alg: "ES256" })) + "." + b64urlStr(JSON.stringify({ aud: new URL(endpoint).origin, exp: now + 3600, sub: "https://jpyc-map.pages.dev" }));
  const key = await crypto.subtle.importKey("jwk", vk.priv, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(input));
  return `vapid t=${input}.${b64url(sig)}, k=${vk.pub}`;
}
// 通知の中身を、受け取る端末だけが読めるように暗号化する（RFC 8291 / aes128gcm）
const u8 = (b) => Uint8Array.from(atob(String(b).replace(/-/g, "+").replace(/_/g, "/") + "===".slice((String(b).length + 3) % 4)), (c) => c.charCodeAt(0));
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
async function hkdf(salt, ikm, info, len) {
  const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, k, len * 8));
}
export async function encryptPush(keys, text) {
  const ua = u8(keys.p256dh), auth = u8(keys.auth);
  const as = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", as.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", ua, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, as.privateKey, 256));
  const ikm = await hkdf(auth, ecdh, cat(enc.encode("WebPush: info\0"), ua, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
  const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, key, cat(enc.encode(text), new Uint8Array([2]))));
  const head = new Uint8Array(21); head.set(salt, 0); new DataView(head.buffer).setUint32(16, 4096); head[20] = 65;
  return cat(head, asPub, ct);
}
// 送る。中身（title, body, url）があれば暗号化して付ける。結果の番号と理由を返す
async function sendPush(sub, vk, msg) {
  const endpoint = sub.e;
  const headers = { Authorization: await vapidAuth(endpoint, vk), TTL: "86400", Urgency: "high" };
  let body = null;
  if (msg && sub.k && sub.k.p256dh && sub.k.auth) { body = await encryptPush(sub.k, JSON.stringify(msg)); headers["Content-Encoding"] = "aes128gcm"; headers["Content-Type"] = "application/octet-stream"; }
  else headers["Content-Length"] = "0";
  const r = await fetch(endpoint, { method: "POST", headers, body });
  let why = ""; if (r.status >= 400) { try { why = (await r.text()).slice(0, 200); } catch {} console.log("push send", r.status, new URL(endpoint).hostname, why); }
  return { status: r.status, why };
}
const shopMsg = (T, list) => ({ title: T.t(list.length), body: list[0].name + (list.length > 1 ? T.more(list.length - 1) : ""), url: "./#spot-" + encodeURIComponent(list[0].id) });
const PUSH_TXT = {
  ja: { t: (n) => n > 1 ? `新しいお店が${n}件` : "新しいお店ができました", more: (n) => ` ほか${n}件`, test: ["テスト通知", "通知は届いています。新しいお店ができたら、ここでお知らせします。"] },
  en: { t: (n) => n > 1 ? `${n} new shops` : "A new shop was added", more: (n) => ` and ${n} more`, test: ["Test notification", "Notifications are working. We'll tell you here when a new shop is added."] },
  ko: { t: (n) => n > 1 ? `새 가게 ${n}곳` : "새 가게가 생겼어요", more: (n) => ` 외 ${n}곳`, test: ["테스트 알림", "알림이 잘 와요. 새 가게가 생기면 여기서 알려 드릴게요."] },
};
async function pushApi(path, req, env, ctx) {
  if (!env.STATE) return json({ error: "no_kv" }, 500);
  if (path === "/push/key") return json({ key: (await vapidKeys(env)).pub });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let body; try { body = await req.json(); } catch { return json({ error: "body" }, 400); }
  const endpoint = String((body.sub && body.sub.endpoint) || body.endpoint || "");
  if (!okEndpoint(endpoint)) return json({ error: "endpoint" }, 400);
  const id = await subId(endpoint);
  if (path === "/push/sub") {
    const prefs = [...new Set((Array.isArray(body.prefs) ? body.prefs : []).map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 47))];
    const lang = ["ja", "en", "ko"].includes(body.lang) ? body.lang : "ja";
    if (!prefs.length) { await env.STATE.delete("sub:" + id); return json({ ok: true, off: true }); }
    const k = body.sub && body.sub.keys && typeof body.sub.keys.p256dh === "string" && typeof body.sub.keys.auth === "string" ? { p256dh: body.sub.keys.p256dh.slice(0, 200), auth: body.sub.keys.auth.slice(0, 100) } : null;
    await env.STATE.put("sub:" + id, JSON.stringify({ e: endpoint, k, p: prefs, l: lang, t: Date.now() }), { expirationTtl: 400 * 86400 });
    return json({ ok: true });
  }
  if (path === "/push/unsub") { await env.STATE.delete("sub:" + id); await env.STATE.delete("msg:" + id); return json({ ok: true }); }
  if (path === "/push/test") {
    const sub = JSON.parse((await env.STATE.get("sub:" + id)) || "null");
    if (!sub) return json({ error: "not_subscribed" }, 404);
    if (Date.now() - (sub.tt || 0) < 60e3) return json({ error: "wait" }, 429);
    sub.tt = Date.now(); await env.STATE.put("sub:" + id, JSON.stringify(sub), { expirationTtl: 400 * 86400 });
    const T = PUSH_TXT[sub.l || "ja"];
    if (!sub.k) await env.STATE.put("msg:" + id, JSON.stringify([{ test: 1 }]), { expirationTtl: 86400 });
    // 10秒後に送る（そのあいだに画面をロックすると、Apple Watch にも出るのを確かめられる）
    const vk = await vapidKeys(env);
    const run = (async () => {
      await new Promise((r) => setTimeout(r, 10000));
      const res = await sendPush(sub, vk, { title: T.test[0], body: T.test[1], url: "./" });
      if (res.status === 404 || res.status === 410) await env.STATE.delete("sub:" + id);
    })().catch((e) => console.log("push test", e && e.message));
    if (ctx && ctx.waitUntil) ctx.waitUntil(run); else await run;
    return json({ ok: true, later: 10 });
  }
  if (path === "/push/msg") {
    const sub = JSON.parse((await env.STATE.get("sub:" + id)) || "null");
    const T = PUSH_TXT[(sub && sub.l) || "ja"];
    const list = JSON.parse((await env.STATE.get("msg:" + id)) || "[]");
    if (list.length) await env.STATE.delete("msg:" + id);
    if (list[0] && list[0].test) return json({ title: T.test[0], body: T.test[1], url: "./" });
    if (!list.length) return json({ title: T.t(1), body: "", url: "./" });
    return json(shopMsg(T, list));
  }
  return json({ error: "not_found" }, 404);
}
const fval = (f) => f ? (f.stringValue ?? f.integerValue ?? f.doubleValue ?? "") : "";
async function pushCheck(env) {
  if (!env.STATE) return;
  const last = +(await env.STATE.get("push:lastAt")) || 0;
  if (!last) { await env.STATE.put("push:lastAt", String(Date.now())); return; }
  const tok = await googleToken(env);
  const r = await fetch(`${FS}:runQuery`, { method: "POST", headers: { authorization: "Bearer " + tok, "content-type": "application/json" },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "spots" }], where: { fieldFilter: { field: { fieldPath: "at" }, op: "GREATER_THAN", value: { integerValue: String(last) } } }, limit: 50 } }) });
  if (!r.ok) throw new Error("spots " + r.status);
  const nw = (await r.json()).map((x) => x.document).filter(Boolean).map((d) => ({ id: d.name.split("/").pop(), name: String(fval(d.fields.name)).slice(0, 60), pref: +fval(d.fields.pref), at: +fval(d.fields.at) }))
    .filter((s) => s.name && s.pref && s.at > last).sort((a, b) => b.at - a.at);
  if (!nw.length) return;
  await env.STATE.put("push:lastAt", String(Math.max(...nw.map((s) => s.at))));
  const keys = []; let cursor;
  do { const l = await env.STATE.list({ prefix: "sub:", cursor }); keys.push(...l.keys.map((k) => k.name)); cursor = l.list_complete ? null : l.cursor; } while (cursor && keys.length < PUSH_MAX_SUBS);
  if (!keys.length) return;
  const vk = await vapidKeys(env);
  for (const k of keys) {
    const sub = JSON.parse((await env.STATE.get(k)) || "null"); if (!sub) continue;
    const mine = nw.filter((s) => sub.p.includes(s.pref)).map(({ id, name, pref }) => ({ id, name, pref }));
    if (!mine.length) continue;
    const id = k.slice(4);
    if (!sub.k) { const prev = JSON.parse((await env.STATE.get("msg:" + id)) || "[]").filter((m) => !m.test); await env.STATE.put("msg:" + id, JSON.stringify([...mine, ...prev].slice(0, 10)), { expirationTtl: 7 * 86400 }); }
    const { status } = await sendPush(sub, vk, shopMsg(PUSH_TXT[sub.l] || PUSH_TXT.ja, mine));
    if (status === 404 || status === 410) { await env.STATE.delete(k); await env.STATE.delete("msg:" + id); }
  }
}
