// 検索エンジン向けのページ一覧（/sitemap.xml）
// お店がある都道府県・カテゴリ・紹介ページだけ載せる。取得に失敗した空の一覧は配信しない。
import { loadCatalog, sitemapPaths, sitemapXml, withEdgeCache, NO_STORE } from "./_lib/shops.js";

export async function onRequestGet({ request }) {
  const origin = new URL(request.url).origin;
  const cache = globalThis.caches && globalThis.caches.default;
  const now = Date.now();
  return withEdgeCache(cache, origin + "/sitemap.xml", now, () => renderSitemap({ origin, cache, now }));
}

async function renderSitemap({ origin, cache, now }) {
  const loaded = await loadCatalog({ cache, fetchImpl: globalThis.fetch, origin, now });
  if (!loaded.ok) {
    return {
      cacheable: false,
      failed: true,
      response: new Response("", {
        status: 503,
        headers: { "content-type": "application/xml; charset=utf-8", "cache-control": NO_STORE, "cdn-cache-control": "no-store", "retry-after": "120" },
      }),
    };
  }
  const xml = sitemapXml(origin, sitemapPaths(loaded.catalog, now));
  return { cacheable: true, failed: false, response: new Response(xml, { status: 200, headers: { "content-type": "application/xml; charset=utf-8" } }) };
}
