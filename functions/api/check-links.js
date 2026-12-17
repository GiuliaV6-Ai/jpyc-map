// 管理画面のリンク切れチェック。
// 調べるURLは、その場でFirestoreの掲載一覧から取る。クエリのURLは使わない。
// 運営のIDトークンがない呼び出しは外に取りに行かない。同じ範囲は少しの間だけ使い回す。
import { loadCatalog } from "../_lib/shops.js";
import { collectTargets, parsePage, checkOne, mapPool, summarize } from "../_lib/links.js";
import { requireAdmin } from "../_lib/admin-auth.js";

const BATCH_CACHE = "private, max-age=300";

function json(body, status, cacheControl = "no-store") {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": cacheControl,
      "cdn-cache-control": "no-store",
    },
  });
}
function batchRequest(origin, offset, limit) {
  return new Request(`${origin}/__check-links/v1?offset=${offset}&limit=${limit}`, { method: "GET" });
}

export async function onRequestGet({ request }) {
  const gate = await requireAdmin(request, globalThis.fetch);
  if (!gate.ok) return json({ ok: false, error: gate.error }, gate.status);
  const url = new URL(request.url);
  const { offset, limit } = parsePage(url.searchParams);
  const cache = globalThis.caches && globalThis.caches.default;
  const key = batchRequest(url.origin, offset, limit);
  if (cache) {
    try {
      const hit = await cache.match(key);
      if (hit) return hit;
    } catch { /* キャッシュが読めなくても、その場で調べる */ }
  }
  const now = Date.now();
  const loaded = await loadCatalog({ cache, fetchImpl: globalThis.fetch, origin: url.origin, now });
  if (!loaded.ok || !loaded.catalog) return json({ ok: false, error: "catalog" }, 503);
  const targets = collectTargets(loaded.catalog, now);
  const slice = targets.slice(offset, offset + limit);
  const results = await mapPool(slice, 6, async (t) => {
    const r = await checkOne(t.url, globalThis.fetch);
    return { id: t.id, name: t.name, kind: t.kind, field: t.field, url: t.url, status: r.status, code: r.code || 0 };
  });
  const next = offset + slice.length < targets.length ? offset + slice.length : null;
  const res = json({ ok: true, total: targets.length, offset, limit, next, summary: summarize(results), results }, 200, BATCH_CACHE);
  if (cache) {
    try { await cache.put(key, res.clone()); } catch { /* 保存できなくても結果は返す */ }
  }
  return res;
}
