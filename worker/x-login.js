// JPYCツカエルMAP の「Xでログイン」中継（Cloudflare Workers）
//
// 流れ: サイト → /login → X の認可画面 → /callback → X API で本人確認
//       → Firebase のカスタムトークンを発行 → サイトへ戻る（#xt=トークン）
//
// 必要な環境変数（Cloudflare の Settings → Variables and Secrets で「Secret」として登録）
//   X_CLIENT_ID      X アプリの OAuth 2.0 Client ID
//   X_CLIENT_SECRET  X アプリの OAuth 2.0 Client Secret
//   FB_SERVICE_ACCOUNT  Firebase の秘密鍵ファイル（JSON）の中身をまるごと

const SITE = "https://giuliav6-ai.github.io/jpyc-map/";

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    try {
      if (url.pathname === "/login") return await login(url, env);
      if (url.pathname === "/callback") return await callback(req, url, env);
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
const back = (hash) => new Response(null, {
  status: 302,
  headers: {
    Location: SITE + "#" + hash,
    "Set-Cookie": "xl=; Path=/callback; HttpOnly; Secure; SameSite=Lax; Max-Age=0",
    "Cache-Control": "no-store",
  },
});

async function login(url, env) {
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
      "Set-Cookie": `xl=${state}.${verifier}; Path=/callback; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
      "Cache-Control": "no-store",
    },
  });
}

async function callback(req, url, env) {
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  if (url.searchParams.get("error")) return back("error=denied");
  const m = (req.headers.get("Cookie") || "").match(/(?:^|;\s*)xl=([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)/);
  if (!code || !state || !m || m[1] !== state) return back("error=state");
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
  if (!tr.ok) { console.log("token", tr.status, await tr.text()); return back("error=token"); }
  const { access_token } = await tr.json();

  // 本人確認（X のユーザーID・ユーザー名）
  const ur = await fetch("https://api.x.com/2/users/me", { headers: { Authorization: "Bearer " + access_token } });
  if (!ur.ok) { console.log("me", ur.status, await ur.text()); return back("error=me"); }
  const { data } = await ur.json();
  if (!data || !/^\d+$/.test(data.id)) return back("error=me");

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
  return back("xt=" + token);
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
