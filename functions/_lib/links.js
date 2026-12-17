// 掲載中のお店のURLだけを調べる。呼び出し側から来たURLは見ない。
// プライベートIP・localhost・メタデータ宛ては接続しない。
export const BATCH_MAX = 20;
export const CHECK_TIMEOUT_MS = 5000;
const XA_RE = /^[A-Za-z0-9_]{1,15}$/;
const IG_RE = /^[A-Za-z0-9._]{1,30}$/;

function ipv4Parts(host) {
  if (/^0x[0-9a-f]+$/i.test(host)) return [Number(host)];
  if (!/^[0-9a-fx.]+$/i.test(host) || !host.includes(".") && !/^\d+$/.test(host) && !/^0x/i.test(host)) return null;
  if (!host.includes(".") && !/^(0x[0-9a-f]+|\d+)$/i.test(host)) return null;
  const bits = host.includes(".") ? host.split(".") : [host];
  if (bits.length < 1 || bits.length > 4) return null;
  const nums = [];
  for (const p of bits) {
    if (!/^(0x[0-9a-f]+|\d+)$/i.test(p)) return null;
    if (/^0x/i.test(p)) nums.push(parseInt(p, 16));
    else if (/^0\d+$/.test(p)) nums.push(parseInt(p, 8));
    else nums.push(parseInt(p, 10));
  }
  if (nums.some(n => !Number.isInteger(n) || n < 0)) return null;
  return nums;
}
function ipv4Number(host) {
  const nums = ipv4Parts(host);
  if (!nums) return null;
  let n = 0;
  if (nums.length === 1) n = nums[0];
  else if (nums.length === 2) n = nums[0] * 2 ** 24 + nums[1];
  else if (nums.length === 3) n = nums[0] * 2 ** 24 + nums[1] * 2 ** 16 + nums[2];
  else n = nums[0] * 2 ** 24 + nums[1] * 2 ** 16 + nums[2] * 2 ** 8 + nums[3];
  if (!Number.isSafeInteger(n) || n < 0 || n > 0xffffffff) return null;
  if (nums.length === 4 && nums.some(v => v > 255)) return null;
  if (nums.length === 3 && (nums[0] > 255 || nums[1] > 255 || nums[2] > 0xffff)) return null;
  if (nums.length === 2 && (nums[0] > 255 || nums[1] > 0xffffff)) return null;
  return n;
}
export function isPrivateIPv4(n) {
  const a = n >>> 24;
  const b = (n >>> 16) & 255;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a >= 224) return true;
  return false;
}
function ipv6Private(host) {
  let h = host.toLowerCase().split("%")[0];
  if (h.startsWith("[") && h.endsWith("]")) h = h.slice(1, -1);
  const mapped = h.match(/(?:^|:)ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) {
    const n = ipv4Number(mapped[1]);
    return n == null || isPrivateIPv4(n);
  }
  if (h.includes(".")) return true;
  if (h === "::" || h === "::1") return true;
  const halves = h.split("::");
  if (halves.length > 2) return true;
  const left = halves[0] ? halves[0].split(":") : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  if (halves.length === 1 && left.length !== 8) return true;
  const missing = 8 - left.length - right.length;
  if (halves.length === 2 && missing < 1) return true;
  const parts = halves.length === 2 ? [...left, ...Array(Math.max(missing, 0)).fill("0"), ...right] : left;
  if (parts.length !== 8) return true;
  if (parts.some(p => !/^[0-9a-f]{1,4}$/.test(p))) return true;
  const words = parts.map(p => parseInt(p, 16));
  if (words.slice(0, 5).every(n => n === 0) && words[5] === 0xffff) {
    return isPrivateIPv4(words[6] * 65536 + words[7]);
  }
  const head = words[0];
  if (head === 0 && words.slice(1, 7).every(n => n === 0) && words[7] <= 1) return true;
  if ((head & 0xfe00) === 0xfc00) return true;
  if ((head & 0xffc0) === 0xfe80) return true;
  if ((head & 0xff00) === 0xff00) return true;
  return false;
}
function hostBlocked(hostname) {
  let host = String(hostname || "").trim().toLowerCase().replace(/\.$/, "");
  if (!host) return true;
  if (host.startsWith("[") && host.endsWith("]")) host = host.slice(1, -1);
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".localdomain")) return true;
  if (host === "metadata.google.internal" || host === "metadata" || host === "instance-data") return true;
  if (host.includes(":")) return ipv6Private(host);
  const v4 = ipv4Number(host);
  if (v4 != null) return isPrivateIPv4(v4);
  if (/^[0-9.]+$/.test(host) || /^0x[0-9a-f]+$/i.test(host)) return true;
  return false;
}
export function isPublicHttpUrl(raw) {
  let u;
  try { u = new URL(String(raw || "")); } catch { return false; }
  if (u.protocol !== "http:" && u.protocol !== "https:") return false;
  if (u.username || u.password) return false;
  if (!u.hostname || hostBlocked(u.hostname)) return false;
  return true;
}
export function classifyStatus(code) {
  const n = Number(code) || 0;
  if (n >= 200 && n < 400) return "ok";
  if (n === 404 || n === 410) return "broken";
  if (n === 403 || n === 429 || n >= 500 || n >= 400) return "warn";
  return "warn";
}
function failureKind(err) {
  const name = err && (err.name || "");
  if (name === "TimeoutError" || name === "AbortError") return "timeout";
  return "network";
}
async function dropBody(res) {
  try { if (res && res.body && res.body.cancel) await res.body.cancel(); } catch { /* 本文は要らない */ }
}
async function once(fetchImpl, url, method, timeoutMs) {
  const res = await fetchImpl(url, {
    method,
    redirect: "manual",
    headers: { "user-agent": "JPYCMapLinkCheck/1.0" },
    referrer: "no-referrer",
    signal: AbortSignal.timeout(timeoutMs),
  });
  return res;
}
export async function checkOne(raw, fetchImpl, opts = {}) {
  const timeoutMs = opts.timeoutMs || CHECK_TIMEOUT_MS;
  if (!isPublicHttpUrl(raw)) return { status: "broken", code: 0, error: "blocked" };
  let current = String(raw);
  for (let hop = 0; hop < 4; hop++) {
    if (!isPublicHttpUrl(current)) return { status: "broken", code: 0, error: "blocked" };
    let res;
    try {
      res = await once(fetchImpl, current, "HEAD", timeoutMs);
    } catch (err) {
      const kind = failureKind(err);
      return { status: kind === "timeout" ? "warn" : "broken", code: 0, error: kind };
    }
    if (res.status === 405 || res.status === 400 || res.status === 501) {
      await dropBody(res);
      try {
        res = await once(fetchImpl, current, "GET", timeoutMs);
      } catch (err) {
        const kind = failureKind(err);
        return { status: kind === "timeout" ? "warn" : "broken", code: 0, error: kind };
      }
    }
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      await dropBody(res);
      if (!loc) return { status: "ok", code: res.status };
      try { current = new URL(loc, current).href; } catch { return { status: "broken", code: res.status, error: "invalid" }; }
      continue;
    }
    const code = res.status;
    await dropBody(res);
    if (code === 404 || code === 410) return { status: "broken", code };
    return { status: classifyStatus(code), code };
  }
  return { status: "warn", code: 0, error: "timeout" };
}

function pushTarget(out, shop, kind, field, url) {
  const u = String(url || "").trim();
  if (!u) return;
  out.push({ id: shop.id, name: shop.name || "", kind, field, url: u });
}
export function collectTargets(catalog, now = Date.now()) {
  const out = [];
  for (const s of (catalog && catalog.spots) || []) {
    if (!s || !s.id || !s.name) continue;
    if (s.tu > 0 && s.tu < now) continue;
    pushTarget(out, s, "spot", "url", s.url);
    if (s.xa && XA_RE.test(s.xa)) pushTarget(out, s, "spot", "xa", "https://x.com/" + s.xa);
    if (s.ig && IG_RE.test(s.ig)) pushTarget(out, s, "spot", "ig", "https://www.instagram.com/" + s.ig + "/");
  }
  for (const o of (catalog && catalog.online) || []) {
    if (!o || !o.id || !o.name) continue;
    pushTarget(out, o, "online", "url", o.url);
    if (o.xa && XA_RE.test(o.xa)) pushTarget(out, o, "online", "xa", "https://x.com/" + o.xa);
    if (o.ig && IG_RE.test(o.ig)) pushTarget(out, o, "online", "ig", "https://www.instagram.com/" + o.ig + "/");
  }
  return out;
}
export function parsePage(params) {
  let offset = parseInt(params.get("offset") || "0", 10);
  let limit = parseInt(params.get("limit") || String(BATCH_MAX), 10);
  if (!Number.isFinite(offset) || offset < 0) offset = 0;
  if (!Number.isFinite(limit) || limit < 1) limit = BATCH_MAX;
  if (limit > BATCH_MAX) limit = BATCH_MAX;
  if (offset > 100000) offset = 100000;
  return { offset, limit };
}
export async function mapPool(items, limit, fn) {
  const out = new Array(items.length);
  let i = 0;
  const n = Math.max(1, Math.min(limit, items.length));
  async function worker() {
    while (i < items.length) {
      const at = i++;
      out[at] = await fn(items[at], at);
    }
  }
  if (items.length) await Promise.all(Array.from({ length: n }, worker));
  return out;
}
export function summarize(results) {
  const summary = { ok: 0, broken: 0, warn: 0 };
  for (const r of results) if (summary[r.status] != null) summary[r.status]++;
  return summary;
}
