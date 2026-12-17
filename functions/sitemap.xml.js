// 検索エンジン向けのページ一覧（/sitemap.xml）
const SLUG = ["hokkaido","aomori","iwate","miyagi","akita","yamagata","fukushima","ibaraki","tochigi","gunma","saitama","chiba","tokyo","kanagawa","niigata","toyama","ishikawa","fukui","yamanashi","nagano","gifu","shizuoka","aichi","mie","shiga","kyoto","osaka","hyogo","nara","wakayama","tottori","shimane","okayama","hiroshima","yamaguchi","tokushima","kagawa","ehime","kochi","fukuoka","saga","nagasaki","kumamoto","oita","miyazaki","kagoshima","okinawa"];
const CATS = ["food","cafe","shop","svc","med","care","beauty","stay","shrine","other"];
const PROJECT = "jpyc-map", API_KEY = "AIzaSyDOamphq-_lkGh9LNguNAokmlKSW3XbGoY";
const CATN = { "飲食": "food", "カフェ・バー": "cafe", "小売・ショップ": "shop", "サービス": "svc", "医療・ヘルスケア": "med", "治療院・ボディケア": "care", "美容・サロン": "beauty", "宿泊・観光": "stay", "神社・お寺": "shrine", "その他": "other" };
export async function onRequestGet({ request }) {
  const o = new URL(request.url).origin;
  // お店がある都道府県・カテゴリのページだけ載せる（0件のページは検索に出さない）
  const prefs = new Set(), cats = new Set(), shops = []; let token = "";
  try {
    for (let i = 0; i < 10; i++) {
      const r = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/spots?key=${API_KEY}&pageSize=300&mask.fieldPaths=pref&mask.fieldPaths=cat&mask.fieldPaths=st&mask.fieldPaths=trialUntil${token ? "&pageToken=" + token : ""}`, { cf: { cacheTtl: 600, cacheEverything: true } });
      if (!r.ok) break; const j = await r.json();
      for (const d of j.documents || []) { const f = d.fields || {}; const p = +(f.pref && (f.pref.integerValue ?? f.pref.doubleValue)) || 0; if (p >= 1 && p <= 47) prefs.add(p); const c = f.cat && f.cat.stringValue; if (CATN[c]) cats.add(CATN[c]); const tu = f.trialUntil ? +(f.trialUntil.integerValue ?? f.trialUntil.doubleValue) : 0; if (!(f.st && f.st.stringValue === "移転") && !(tu > 0 && tu < Date.now())) shops.push(d.name.split("/").pop()); }
      if (!j.nextPageToken) break; token = j.nextPageToken;
    }
  } catch {}
  const urls = ["/", "/guide", "/for-shops", "/warikan", "/area", "/area/online", ...SLUG.filter((_, i) => prefs.has(i + 1)).map(s => "/area/" + s), ...CATS.filter(c => cats.has(c)).map(c => "/area/cat/" + c), ...shops.map(id => "/s/" + id), "/terms"];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${o}${u}</loc></url>`).join("\n")}\n</urlset>\n`;
  return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
