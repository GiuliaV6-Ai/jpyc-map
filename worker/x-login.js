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
//
// 任意（無いときは何もしない。記念SBTの新しい申請をメールで知らせる）
//   RESEND_API_KEY   Resend の API キー
//   NOTIFY_EMAIL     届き先のメールアドレス
//   RESEND_FROM      差出人。未設定なら JPYCツカエルMAP <onboarding@resend.dev>

import { secp256k1 } from "@noble/curves/secp256k1";
import { keccak_256 } from "@noble/hashes/sha3";
import { SBT_NEED, sbtClaimMail, sbtDocId, sbtMailFrom, sbtNormAddress, sbtPickTiers, sbtTestMail } from "./sbt.js";

// ログインを受け付けるサイト（ここに無い場所からは使えません）
const SITES = {
  "https://giuliav6-ai.github.io": "https://giuliav6-ai.github.io/jpyc-map/",
  "https://jpyc-map.pages.dev": "https://jpyc-map.pages.dev/",
};
const DEFAULT_ORIGIN = "https://jpyc-map.pages.dev";
const siteOf = (origin) => (Object.prototype.hasOwnProperty.call(SITES, origin) ? origin : null);

export default {
  // 毎日 3:00（日本時間）に自動バックアップ
  // 5分ごと：運営へのお知らせを Discord に送る（DISCORD_WEBHOOK を入れたときだけ）
  async scheduled(event, env, ctx) {
    if (event.cron === "*/5 * * * *") { ctx.waitUntil(discordPoll(env).catch((e) => console.log("discord", e && e.message))); return; }
    ctx.waitUntil(backup(env).catch((e) => console.log("backup", e && e.message)));
    ctx.waitUntil(pushCleanup(env).catch((e) => console.log("push cleanup", e && e.message)));
  },
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    try {
      // 今日のバックアップがまだなら取る（1日1回まで。中身は返さず件数だけ）
      if (url.pathname === "/backup/run") return json(await backupOnce(env));
      // 最新のバックアップの日時と件数だけ（中身は出さない）
      if (url.pathname === "/backup/last") return cors(json(JSON.parse((await env.STATE.get("backup:last")) || "{}")), siteOf(req.headers.get("Origin") || ""));
      if (url.pathname === "/hit" && req.method === "POST") return cors(json(await visitHit(env)), siteOf(req.headers.get("Origin") || ""));
      if (url.pathname === "/count") return cors(await visitCount(env, url), siteOf(req.headers.get("Origin") || ""));
      if (url.pathname === "/status") return cors(json({ x: (await xPaused(env)) ? "paused" : "ok" }), siteOf(req.headers.get("Origin") || ""));
      // Discord につながっているかの確認（試しの投稿を1回。10分に1回まで）
      if (url.pathname === "/discord/test") return json(await discordTest(env));
      // 記念SBTのメール通知が設定されているか（宛先も鍵も返さない）
      if (url.pathname === "/mail/status") return json({ configured: mailConfigured(env) });
      // 試しのメールを1通（5分に1回まで）
      if (url.pathname === "/mail/test") {
        if (req.method !== "GET") return json({ ok: false, error: "method" }, 405);
        return json(await mailTest(env));
      }
      // Discord への送信がちゃんと回っているか（最後に動いた時刻と、どこまで見たかだけ。中身は出さない）
      if (url.pathname === "/discord/status") return json({ webhook: !!env.DISCORD_WEBHOOK, lastRun: +((await env.STATE.get("dc:lastrun")) || 0) || null, seen: Object.fromEntries(await Promise.all(DC_COLS.map(async ([c]) => [c, +((await env.STATE.get("dc:seen:" + c)) || 0) || null]))) });
      if (url.pathname === "/news") return cors(await news(env), siteOf(req.headers.get("Origin") || ""));
      if (url.pathname === "/tip") {
        const origin = siteOf(req.headers.get("Origin") || "");
        if (req.method === "OPTIONS") return cors(new Response(null, { status: 204 }), origin);
        if (req.method !== "POST" || !origin) return json({ error: "origin" }, 403);
        return cors(await tip(req, env), origin);
      }
      // 記念SBTの申請（ログイン必須。同じウォレット＋階級は1回だけ）
      if (url.pathname === "/sbt") {
        const origin = siteOf(req.headers.get("Origin") || "");
        if (req.method === "OPTIONS") return cors(new Response(null, { status: 204 }), origin);
        if (req.method !== "POST" || !origin) return json({ error: "origin" }, 403);
        return cors(await sbtClaim(req, env, ctx), origin);
      }
      if (url.pathname === "/login") return await login(url, env);
      if (url.pathname === "/callback") return await callback(req, url, env);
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
// 運営が選んで載せるJPYC関連ニュース（JPYC社のプレスリリース以外）。新しいものを上に足す
const NEWS_PICKS = [
  { t: "松屋銀座でステーブルコイン決済の実証開始、USDCとJPYC対応。JCB・デジガレ・CPSと実施", u: "https://www.neweconomy.jp/posts/634540", d: Date.parse("2026-12-14T12:00:00+09:00"), s: "あたらしい経済" },
];
const unxml = (t) => String(t || "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&amp;/g, "&").replace(/<[^>]*>/g, "").trim();
export function parseNews(xml) {
  const out = [];
  for (const m of String(xml).matchAll(/<item[\s>][\s\S]*?<\/item>/g)) {
    const it = m[0];
    const t = unxml((it.match(/<title>([\s\S]*?)<\/title>/) || [])[1]).slice(0, 140);
    const u = unxml((it.match(/<link>([\s\S]*?)<\/link>/) || [])[1]);
    const d = Date.parse(unxml((it.match(/<dc:date>([\s\S]*?)<\/dc:date>|<pubDate>([\s\S]*?)<\/pubDate>/) || []).slice(1).find(Boolean)));
    if (t && /^https:\/\/prtimes\.jp\//.test(u) && d) out.push({ t, u, d, s: "PR TIMES" });
    if (out.length >= 12) break;
  }
  return out;
}
async function news(env) {
  const hdr = { "content-type": "application/json", "Cache-Control": "public, max-age=600" };
  try { const c = env.STATE && (await env.STATE.get("news2")); if (c) return new Response(c, { headers: hdr }); } catch {}
  let items = [];
  try {
    const r = await fetch(NEWS_RSS, { headers: { "User-Agent": "JPYC-TsukaeruMAP/1.0 (+https://jpyc-map.pages.dev/)" } });
    if (r.ok) items = parseNews(await r.text());
  } catch (e) { console.log("news", e && e.message); }
  const rssOk = items.length > 0;
  items = [...NEWS_PICKS, ...items].sort((a, b) => b.d - a.d).slice(0, 15);
  const body = JSON.stringify({ items, at: Date.now() });
  if (rssOk) { try { if (env.STATE) await env.STATE.put("news2", body, { expirationTtl: 1800 }); } catch {} }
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
const BACKUP_COLS = ["spots", "online", "chat", "users", "admins", "reports", "contact", "tips", "claims", "sbt"];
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

// スマホ・Apple Watchへの通知（試したあと取りやめ）で置いた宛先などを消す。残っていなければ何もしない
async function pushCleanup(env) {
  if (!env.STATE) return;
  for (const prefix of ["sub:", "msg:", "push:"]) {
    let cursor;
    do { const l = await env.STATE.list({ prefix, cursor }); for (const k of l.keys) await env.STATE.delete(k.name); cursor = l.list_complete ? null : l.cursor; } while (cursor);
  }
}

// ---- 運営へのお知らせを Discord に送る ----
// 情報提供・オーナー申請・通報・お問い合わせのうち、前に見たあとに届いたものだけを送る。
// はじめて動いたときは「ここまで見た」と覚えるだけで、過去の分は送らない。お問い合わせは中身を送らない（個人の連絡先が入りうるため）
const PREF_NAMES = ["北海道","青森県","岩手県","宮城県","秋田県","山形県","福島県","茨城県","栃木県","群馬県","埼玉県","千葉県","東京都","神奈川県","新潟県","富山県","石川県","福井県","山梨県","長野県","岐阜県","静岡県","愛知県","三重県","滋賀県","京都府","大阪府","兵庫県","奈良県","和歌山県","鳥取県","島根県","岡山県","広島県","山口県","徳島県","香川県","愛媛県","高知県","福岡県","佐賀県","長崎県","熊本県","大分県","宮崎県","鹿児島県","沖縄県"];
const DC_COLS = [
  // 新しく登録されたお店（地図・ネット）
  ["spots", (f, id) => ({ title: "📍 新しいお店が地図に登録されました", lines: [`${f.name || ""}（${PREF_NAMES[(+f.pref || 0) - 1] || ""}・${f.cat || ""}）`, f.addr && `住所：${f.addr}`, f.how && `払い方：${f.how}`], link: `https://jpyc-map.pages.dev/s/${encodeURIComponent(id)}` })],
  ["online", (f) => ({ title: "🛍️ 新しいネットのお店が登録されました", lines: [`${f.name || ""}（${f.genre || ""}）`, f.url && f.url, f.note && `ひとこと：${f.note}`], link: "https://jpyc-map.pages.dev/" })],
  ["tips", (f) => ({ title: "💡 お店の情報提供", lines: [f.name && `店名：${f.name}`, f.place && `場所：${f.place}`, f.fetched && `📄 ${f.fetched}`, f.note && `ひとこと：${f.note}`, f.url && f.url, f.byUid ? `👤 提供：${f.byName || "（表示名なし）"}${f.byXh ? ` @${f.byXh}` : ""}` : "👤 提供：ログインなし"] })],
  ["claims", (f) => ({ title: f.kind === "online" ? "🏪 オーナー申請（ネットのお店）" : "🏪 オーナー申請", lines: [`お店：${f.spotName || ""}`, `申請した人：${f.name || ""}`, f.via === "dm" ? "💬 運営とDM済み（DMの相手と同じアカウントか確認）" : `確認の言葉：${f.code || ""}`, f.proof] })],
  ["reports", (f) => ({ title: f.reason === "review" ? "🚩 口コミの通報" : "🚩 看板の通報", lines: [`お店：${f.spotName || ""}`, f.note && `内容：${f.note}`] })],
  ["contact", () => ({ title: "✉️ お問い合わせ", lines: ["内容は管理画面で確認してください"] })],
  ["sbt", (f) => ({ title: "🐸 記念SBTの申請", lines: [`階級：${f.tier || ""}`, f.nick && `ニックネーム：${f.nick}`, "ウォレットアドレスは管理画面で確認してください"] })],
];
const fsVal = (v) => (v == null ? "" : v.stringValue ?? v.timestampValue ?? v.integerValue ?? v.doubleValue ?? "");
// 届いた時刻（ミリ秒）：タイムスタンプでも、数（ミリ秒）でも読む
const fsAt = (v) => (v == null ? 0 : v.timestampValue ? Date.parse(v.timestampValue) || 0 : +(v.integerValue ?? v.doubleValue ?? 0) || 0);
async function dcPost(env, content) {
  try {
    const r = await fetch(env.DISCORD_WEBHOOK, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ username: "JPYCツカエルMAP", content: content.slice(0, 1900), allowed_mentions: { parse: [] } }) });
    if (!r.ok) console.log("discord post", r.status);
    return r.ok;
  } catch (e) { console.log("discord post", e && e.message); return false; }
}
async function discordPoll(env) {
  if (!env.DISCORD_WEBHOOK) return;
  await env.STATE.put("dc:lastrun", String(Date.now()));
  const tok = await googleToken(env);
  let sent = 0;
  for (const [col, fmt] of DC_COLS) {
    const key = "dc:seen:" + col, lastS = await env.STATE.get(key), last = lastS ? +lastS : 0;
    const r = await fetch(`${FS}/${col}?orderBy=at%20desc&pageSize=10`, { headers: { authorization: "Bearer " + tok } });
    if (!r.ok) { console.log("dc list", col, r.status); continue; }
    const docs = ((await r.json()).documents || []).map((d) => ({ id: String(d.name || "").split("/").pop(), at: fsAt(d.fields?.at), f: Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, String(fsVal(v))])) })).filter((d) => d.at);
    const newest = docs.reduce((m, d) => (d.at > m ? d.at : m), last);
    if (!lastS) { await env.STATE.put(key, String(newest || Date.now())); continue; }
    for (const d of docs.filter((d) => d.at > last).reverse()) {
      if (sent >= 15) break;
      const m = fmt(d.f, d.id);
      const text = `**${m.title}**\n` + m.lines.filter(Boolean).map((l) => clip(l, 300).replace(/@/g, "＠")).join("\n") + (m.link ? `\n→ ${m.link}` : "\n→ https://jpyc-map.pages.dev/ （管理画面で確認）");
      if (await dcPost(env, text)) sent++;
    }
    if (newest > last) await env.STATE.put(key, String(newest));
  }
}
async function discordTest(env) {
  if (!env.DISCORD_WEBHOOK) return { ok: false, error: "DISCORD_WEBHOOK が入っていません" };
  if (await env.STATE.get("dc:test")) return { ok: false, error: "試しの投稿は10分に1回までです" };
  await env.STATE.put("dc:test", "1", { expirationTtl: 600 });
  return { ok: await dcPost(env, "✅ JPYCツカエルMAP とつながりました。新しいお店の登録と、運営へのお知らせ（情報提供・オーナー申請・通報・お問い合わせ）が、ここに届きます。") };
}

// ---- 記念SBTの申請をメールで知らせる（Resend。鍵が無いときは送らない）----
const mailConfigured = (env) => !!(env && String(env.RESEND_API_KEY || "").trim() && String(env.NOTIFY_EMAIL || "").trim());
async function resendSend(env, mail) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: "Bearer " + String(env.RESEND_API_KEY).trim(), "content-type": "application/json" },
    body: JSON.stringify({ from: sbtMailFrom(env.RESEND_FROM), to: [String(env.NOTIFY_EMAIL).trim()], subject: mail.subject, text: mail.text }),
  });
  try { await r.text(); } catch {}
  if (!r.ok) console.log("resend", r.status);
  return r.ok;
}
async function sendSbtClaimMail(env, info) {
  try {
    if (!mailConfigured(env)) return;
    await resendSend(env, sbtClaimMail(info));
  } catch (e) { console.log("sbt mail", e && e.message); }
}
function queueSbtMail(env, ctx, info) {
  if (!mailConfigured(env)) return;
  const job = sendSbtClaimMail(env, info);
  try { if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(job); } catch (e) { console.log("sbt mail", e && e.message); }
}
async function mailTest(env) {
  if (!mailConfigured(env)) return { ok: false, error: "RESEND_API_KEY と NOTIFY_EMAIL が入っていません" };
  if (!env.STATE) return { ok: false, error: "いま試せません" };
  try {
    if (await env.STATE.get("mail:test")) return { ok: false, error: "試しのメールは5分に1回までです" };
    await env.STATE.put("mail:test", "1", { expirationTtl: 300 });
  } catch (e) { console.log("mail test", e && e.message); return { ok: false, error: "いま試せません" }; }
  try {
    return (await resendSend(env, sbtTestMail())) ? { ok: true } : { ok: false, error: "送信できませんでした" };
  } catch (e) { console.log("mail test", e && e.message); return { ok: false, error: "送信できませんでした" }; }
}

// ---- ログインなしの「お店の情報提供」----
// 店名と場所だけを受け取り、Firestore の tips に入れる（管理者だけが読める）。
// 連投よけ：同じ回線から1時間に5件、全体で1日300件まで。IPそのものは保存しない。
const clip = (v, n) => [...String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim()].slice(0, n).join("");
// URLの中身をのぞく：Xの投稿は公式の埋め込み用の窓口から本文を、ほかのページはタイトルと説明文を取る。
// 失敗しても送信は止めない。読むのは最初の200KBまで、4秒で打ち切る。
const stripTags = h => h.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&mdash;/g, "—").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
async function peek(link) {
  try {
    const u = new URL(link);
    if (u.protocol !== "https:" || /^(localhost|[\d.]+|\[.*\])$/i.test(u.hostname) || !u.hostname.includes(".")) return "";
    const ctl = AbortSignal.timeout(4000);
    if (/^(www\.|mobile\.)?(x|twitter)\.com$/i.test(u.hostname) && /\/status\/\d+/.test(u.pathname)) {
      const r = await fetch("https://publish.twitter.com/oembed?omit_script=1&dnt=1&url=" + encodeURIComponent(link), { signal: ctl });
      if (!r.ok) return "";
      const j = await r.json();
      return clip(`[X] ${j.author_name || ""}：${stripTags(String(j.html || "").replace(/<\/p>[\s\S]*$/i, ""))}`, 400);
    }
    const r = await fetch(link, { signal: ctl, redirect: "follow", headers: { "user-agent": "Mozilla/5.0 (compatible; JPYC-Map-Tip/1.0)", accept: "text/html" } });
    if (!r.ok || !/text\/html/i.test(r.headers.get("content-type") || "")) return "";
    const reader = r.body.getReader(); let buf = new Uint8Array(0);
    while (buf.length < 200000) { const { done, value } = await reader.read(); if (done) break; const n = new Uint8Array(buf.length + value.length); n.set(buf); n.set(value, buf.length); buf = n; }
    try { reader.cancel(); } catch {}
    const html = new TextDecoder().decode(buf);
    const meta = k => (html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${k}["'][^>]*content=["']([^"']*)["']`, "i")) || html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${k}["']`, "i")) || [])[1] || "";
    const title = meta("og:title") || (html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || "";
    const desc = meta("og:description") || meta("description");
    return clip(stripTags([title, desc].filter(Boolean).join(" ／ ")), 400);
  } catch { return ""; }
}
// ログインしている人の情報提供：FirebaseのIDトークンを確かめて、送った人（表示名・Xのアカウント）を運営にだけ伝える
const b64dec = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
async function idTokenPayload(tok) {
  try {
    const [h, p, sig] = String(tok || "").split(".");
    if (!h || !p || !sig) return null;
    const hd = JSON.parse(new TextDecoder().decode(b64dec(h))), pl = JSON.parse(new TextDecoder().decode(b64dec(p)));
    const now = Math.floor(Date.now() / 1000);
    if (hd.alg !== "RS256" || pl.aud !== PROJECT || pl.iss !== "https://securetoken.google.com/" + PROJECT || !(pl.exp > now) || !(pl.iat <= now + 60) || !pl.sub) return null;
    const keys = await fetch("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com", { cf: { cacheTtl: 3600, cacheEverything: true } }).then((r) => r.json());
    const jwk = (keys.keys || []).find((k) => k.kid === hd.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64dec(sig), enc.encode(h + "." + p));
    return ok ? pl : null;
  } catch { return null; }
}
async function verifyIdToken(tok) {
  const pl = await idTokenPayload(tok);
  return pl ? String(pl.sub) : null;
}
async function tip(req, env) {
  let b;
  try { const t = await req.text(); if (t.length > 4000) return json({ error: "too_long" }, 413); b = JSON.parse(t); } catch { return json({ error: "bad_request" }, 400); }
  if (b.hp) return json({ ok: true }); // 機械の送信（見えない欄に入力あり）は受け取ったふりをして捨てる
  const name = clip(b.name, 60), place = clip(b.place, 120), note = clip(b.note, 300);
  let link = clip(b.url, 200);
  if (link && !/^https:\/\/[^\s<>"]+\.[^\s<>"]+$/.test(link)) link = "";
  // URLだけでも送れる（Xの投稿・記事・お店のページ）。名前と場所がないときは、URLの中身を少し読んで運営に見せる
  if (!link && (!name || !place)) return json({ error: "required" }, 400);
  const ip = req.headers.get("CF-Connecting-IP") || "0";
  const ih = (await hmac(env, "tip:" + ip)).slice(0, 16);
  const kIp = "tip:ip:" + ih, kDay = "tip:day:" + jstDate();
  const nIp = +((await env.STATE.get(kIp)) || 0), nDay = +((await env.STATE.get(kDay)) || 0);
  if (nIp >= 5 || nDay >= 300) return json({ error: "busy" }, 429);
  await env.STATE.put(kIp, String(nIp + 1), { expirationTtl: 3600 });
  await env.STATE.put(kDay, String(nDay + 1), { expirationTtl: 2 * 86400 });
  const fetched = link ? await peek(link) : "";
  const tok = await googleToken(env);
  let byUid = "", byName = "", byXh = "";
  const uid = b.idt ? await verifyIdToken(b.idt) : null;
  if (uid && /^[A-Za-z0-9_:-]{1,128}$/.test(uid)) {
    byUid = uid;
    try {
      const u = await fetch(`${FS}/users/${encodeURIComponent(uid)}`, { headers: { authorization: "Bearer " + tok } });
      if (u.ok) { const f = (await u.json()).fields || {}; byName = clip(f.name && f.name.stringValue, 20); byXh = clip(f.xh && f.xh.stringValue, 15); }
    } catch {}
  }
  const fields = { name: { stringValue: name }, place: { stringValue: place }, note: { stringValue: note }, url: { stringValue: link }, fetched: { stringValue: fetched }, byUid: { stringValue: byUid }, byName: { stringValue: byName }, byXh: { stringValue: byXh }, ih: { stringValue: ih }, at: { timestampValue: new Date().toISOString() } };
  const r = await fetch(`${FS}/tips`, { method: "POST", headers: { authorization: "Bearer " + tok, "content-type": "application/json" }, body: JSON.stringify({ fields }) });
  if (!r.ok) { console.log("tip", r.status, await r.text()); return json({ error: "save" }, 500); }
  return json({ ok: true });
}

// ---- 記念SBTの申請（Frog BO・Polygon・譲渡不可）----
// ログインした人の「ツカエタ」件数を看板から数え、足りている階級だけを受け付ける。
// 文書IDは「階級_ウォレット」なので、同じアドレスへの同じ階級の二重申請は保存されない。
// 同じアカウントからの同じ階級も、先に届いていれば受け付けない。
// 地図のお店とネットのお店、両方の「ツカエタ」を数える
async function countOkSpots(tok, uid) {
  const [a, b] = await Promise.all([countOkIn(tok, uid, "spots"), countOkIn(tok, uid, "online")]);
  return a + b;
}
async function countOkIn(tok, uid, col) {
  const r = await fetch(`${FS}:runAggregationQuery`, { method: "POST", headers: { authorization: "Bearer " + tok, "content-type": "application/json" },
    body: JSON.stringify({ structuredAggregationQuery: { structuredQuery: { from: [{ collectionId: col }], where: { fieldFilter: { field: { fieldPath: "ok" }, op: "ARRAY_CONTAINS", value: { stringValue: uid } } } }, aggregations: [{ alias: "n", count: {} }] } }) });
  if (!r.ok) throw new Error("count " + r.status);
  const j = await r.json();
  return +((((j[0] || {}).result || {}).aggregateFields || {}).n || {}).integerValue || 0;
}
async function tiersOwnedBy(tok, uid) {
  const r = await fetch(`${FS}:runQuery`, { method: "POST", headers: { authorization: "Bearer " + tok, "content-type": "application/json" },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "sbt" }], where: { fieldFilter: { field: { fieldPath: "by" }, op: "EQUAL", value: { stringValue: uid } } }, select: { fields: [{ fieldPath: "tier" }] } } }) });
  if (!r.ok) throw new Error("mine " + r.status);
  const owned = new Set();
  for (const row of await r.json()) {
    const t = row.document && row.document.fields && row.document.fields.tier && row.document.fields.tier.stringValue;
    if (t) owned.add(t);
  }
  return owned;
}
async function sbtClaim(req, env, ctx) {
  let b;
  try { const t = await req.text(); if (t.length > 4000) return json({ error: "too_long" }, 413); b = JSON.parse(t); } catch { return json({ error: "bad_request" }, 400); }
  if (b.hp) return json({ ok: true, saved: [], already: [], locked: [] });
  const address = sbtNormAddress(b.address);
  const tiers = sbtPickTiers(b.tiers != null ? b.tiers : b.tier);
  if (!address) return json({ error: "bad_wallet" }, 400);
  if (!tiers.length) return json({ error: "bad_tier" }, 400);
  const pl = await idTokenPayload(b.idt);
  const uid = pl && /^[A-Za-z0-9_:-]{1,128}$/.test(String(pl.sub || "")) ? String(pl.sub) : "";
  if (!uid) return json({ error: "auth" }, 401);
  const xh = /^[A-Za-z0-9_]{1,15}$/.test(String(pl.xh || "")) ? String(pl.xh) : "";
  const nick = clip(b.nick, 40);
  if (!env.STATE || !env.FB_SERVICE_ACCOUNT) return json({ error: "save" }, 500);
  let ih, uh;
  try {
    ih = (await hmac(env, "sbt:" + (req.headers.get("CF-Connecting-IP") || "0"))).slice(0, 16);
    uh = (await hmac(env, "sbtu:" + uid)).slice(0, 16);
  } catch { return json({ error: "save" }, 500); }
  const kIp = "sbt:ip:" + ih, kUid = "sbt:uid:" + uh;
  const nIp = +((await env.STATE.get(kIp)) || 0), nUid = +((await env.STATE.get(kUid)) || 0);
  if (nIp >= 12 || nUid >= 8) return json({ error: "busy" }, 429);
  let tok, stamps, owned;
  try { tok = await googleToken(env); stamps = await countOkSpots(tok, uid); owned = await tiersOwnedBy(tok, uid); }
  catch (e) { console.log("sbt count", e && e.message); return json({ error: / 429$/.test(String(e && e.message)) ? "quota" : "save" }, / 429$/.test(String(e && e.message)) ? 503 : 500); }
  const saved = [], already = [], locked = [];
  const at = new Date().toISOString();
  let mailed = false;
  const notify = () => {
    if (mailed || !saved.length) return;
    mailed = true;
    queueSbtMail(env, ctx, { tiers: saved, stamps, nick, xh, address, at });
  };
  for (const tier of tiers) {
    if (stamps < SBT_NEED[tier]) { locked.push(tier); continue; }
    if (owned.has(tier)) { already.push(tier); continue; }
    const id = sbtDocId(tier, address);
    const fields = {
      tier: { stringValue: tier }, address: { stringValue: address }, quantity: { integerValue: "1" },
      stamps: { integerValue: String(stamps) }, nick: { stringValue: nick }, by: { stringValue: uid },
      xh: { stringValue: xh }, sent: { booleanValue: false }, at: { timestampValue: at },
    };
    const r = await fetch(`${FS}/sbt?documentId=${encodeURIComponent(id)}`, { method: "POST", headers: { authorization: "Bearer " + tok, "content-type": "application/json" }, body: JSON.stringify({ fields }) });
    if (r.status === 409) { already.push(tier); continue; }
    if (!r.ok) { console.log("sbt", tier, r.status); notify(); return json({ error: "save", saved, already, locked }, 500); }
    saved.push(tier); owned.add(tier);
  }
  if (saved.length) {
    notify();
    await env.STATE.put(kIp, String(nIp + 1), { expirationTtl: 3600 });
    await env.STATE.put(kUid, String(nUid + 1), { expirationTtl: 86400 });
  }
  if (!saved.length && !already.length) return json({ error: "locked", saved, already, locked, stamps }, 403);
  return json({ ok: true, saved, already, locked, stamps });
}

// ---- 訪問カウンター（暫定）。同じ端末は1日1回だけ数える（端末側で判定）。KVなので厳密ではない。
async function visitHit(env) {
  if (!env.STATE) return { ok: false };
  const kT = "cnt:total", kD = "cnt:d:" + jstDate();
  const [t, n] = await Promise.all([env.STATE.get(kT), env.STATE.get(kD)]);
  await Promise.all([env.STATE.put(kT, String((+t || 0) + 1)), env.STATE.put(kD, String((+n || 0) + 1), { expirationTtl: 40 * 86400 })]);
  return { ok: true };
}
async function visitCount(env, url) {
  const cache = globalThis.caches && globalThis.caches.default, key = new Request(url.origin + "/count-cache");
  if (cache) { const hit = await cache.match(key); if (hit) return new Response(hit.body, hit); }
  let body = { today: 0, yesterday: 0, total: 0 };
  if (env.STATE) {
    const [t, a, b] = await Promise.all([env.STATE.get("cnt:total"), env.STATE.get("cnt:d:" + jstDate()), env.STATE.get("cnt:d:" + jstDate(Date.now() - 864e5))]);
    body = { today: +a || 0, yesterday: +b || 0, total: +t || 0 };
  }
  const res = new Response(JSON.stringify(body), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=60" } });
  if (cache) { try { await cache.put(key, res.clone()); } catch {} }
  return res;
}
