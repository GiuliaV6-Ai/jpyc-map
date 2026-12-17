import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "./x-login.bundle.js";

function kv(initial = {}) {
  const m = new Map(Object.entries(initial));
  return {
    async get(k) { return m.has(k) ? m.get(k) : null; },
    async put(k, v) { m.set(k, v); },
  };
}

const get = (path, env, ctx) => worker.fetch(new Request("https://worker.test" + path), env, ctx);

test("mail status reports configuration without secrets", async () => {
  assert.deepEqual(await (await get("/mail/status", {})).json(), { configured: false });
  assert.deepEqual(await (await get("/mail/status", { RESEND_API_KEY: "  ", NOTIFY_EMAIL: "admin@example.com" })).json(), { configured: false });
  const body = await (await get("/mail/status", { RESEND_API_KEY: "re_secret", NOTIFY_EMAIL: "admin@example.com" })).json();
  assert.deepEqual(body, { configured: true });
  assert.equal(JSON.stringify(body).includes("re_secret"), false);
  assert.equal(JSON.stringify(body).includes("admin@example.com"), false);
});

test("mail test refuses a non-GET and a missing key without sending", async () => {
  const calls = [];
  const orig = globalThis.fetch;
  globalThis.fetch = async (url) => { calls.push(String(url)); return new Response("{}", { status: 200 }); };
  try {
    const denied = await worker.fetch(new Request("https://worker.test/mail/test", { method: "POST" }), { STATE: kv(), RESEND_API_KEY: "re_secret", NOTIFY_EMAIL: "admin@example.com" });
    assert.equal(denied.status, 405);
    assert.deepEqual(await denied.json(), { ok: false, error: "method" });
    const missing = await get("/mail/test", { STATE: kv(), NOTIFY_EMAIL: "admin@example.com" });
    const body = await missing.json();
    assert.deepEqual(body, { ok: false, error: "RESEND_API_KEY と NOTIFY_EMAIL が入っていません" });
    assert.equal(JSON.stringify(body).includes("admin@example.com"), false);
    assert.equal(calls.length, 0);
  } finally {
    globalThis.fetch = orig;
  }
});

test("mail test sends one Japanese note, then waits five minutes", async () => {
  const calls = [];
  const orig = globalThis.fetch;
  globalThis.fetch = async (url, init) => { calls.push({ url: String(url), init }); return new Response("{}", { status: 200 }); };
  try {
    const env = { STATE: kv(), RESEND_API_KEY: "re_secret", NOTIFY_EMAIL: " admin@example.com " };
    const ok = await (await get("/mail/test", env)).json();
    assert.deepEqual(ok, { ok: true });
    const again = await (await get("/mail/test", env)).json();
    assert.deepEqual(again, { ok: false, error: "試しのメールは5分に1回までです" });
    assert.equal(JSON.stringify(again).includes("re_secret"), false);
    assert.equal(JSON.stringify(again).includes("example.com"), false);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, "https://api.resend.com/emails");
    assert.equal(calls[0].init.headers.authorization, "Bearer re_secret");
    const payload = JSON.parse(calls[0].init.body);
    assert.equal(payload.from, "JPYCツカエルMAP <onboarding@resend.dev>");
    assert.deepEqual(payload.to, ["admin@example.com"]);
    assert.equal(payload.subject, "【JPYCツカエルMAP】記念SBTのメール通知テスト");
    assert.match(payload.text, /記念SBTのメール通知がつながりました/);
    assert.equal(payload.text.includes("re_secret"), false);
  } finally {
    globalThis.fetch = orig;
  }
});

test("a failed Resend call stays in the JSON error and does not echo the body", async () => {
  const orig = globalThis.fetch;
  globalThis.fetch = async () => new Response("do-not-leak admin@example.com re_secret", { status: 422 });
  try {
    const env = { STATE: kv(), RESEND_API_KEY: "re_secret", NOTIFY_EMAIL: "admin@example.com" };
    const body = await (await get("/mail/test", env)).json();
    assert.deepEqual(body, { ok: false, error: "送信できませんでした" });
    assert.equal(JSON.stringify(body).includes("do-not-leak"), false);
    assert.equal(JSON.stringify(body).includes("re_secret"), false);
    assert.equal(JSON.stringify(body).includes("example.com"), false);
  } finally {
    globalThis.fetch = orig;
  }
});
