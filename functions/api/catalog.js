// 地図アプリが最初に読むお店一覧（地図のお店とネットのお店）。
// エッジで15分使い回し、Firestore の読み取りを地図を開く人数に比例させない。
import { loadRawCatalog } from "../_lib/shops.js";

export async function onRequestGet({ request }) {
  const url = new URL(request.url);
  const cache = globalThis.caches && globalThis.caches.default;
  const now = Date.now();
  const got = await loadRawCatalog({ cache, fetchImpl: globalThis.fetch, origin: url.origin, now });
  if (!got.ok) {
    return new Response(JSON.stringify({ ok: false }), { status: 503, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "retry-after": "60" } });
  }
  return new Response(JSON.stringify({ ok: true, ...got.body }), {
    status: 200,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=60", "x-fetched-at": String(got.at) },
  });
}
