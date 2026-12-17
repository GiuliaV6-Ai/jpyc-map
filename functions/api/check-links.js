// 管理画面のリンク切れチェック。
// 調べるURLは、その場でFirestoreの掲載一覧から取る。クエリのURLは使わない。
import { loadCatalog } from "../_lib/shops.js";
import { collectTargets, parsePage, checkOne, mapPool, summarize } from "../_lib/links.js";

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export async function onRequestGet({ request }) {
  const url = new URL(request.url);
  const { offset, limit } = parsePage(url.searchParams);
  const now = Date.now();
  const cache = globalThis.caches && globalThis.caches.default;
  const loaded = await loadCatalog({ cache, fetchImpl: globalThis.fetch, origin: url.origin, now });
  if (!loaded.ok || !loaded.catalog) return json({ ok: false, error: "catalog" }, 503);
  const targets = collectTargets(loaded.catalog, now);
  const slice = targets.slice(offset, offset + limit);
  const results = await mapPool(slice, 6, async (t) => {
    const r = await checkOne(t.url, globalThis.fetch);
    return { id: t.id, name: t.name, kind: t.kind, field: t.field, url: t.url, status: r.status, code: r.code || 0 };
  });
  const next = offset + slice.length < targets.length ? offset + slice.length : null;
  return json({ ok: true, total: targets.length, offset, limit, next, summary: summarize(results), results }, 200);
}
