// お店ごとのシェア用ページ（/s/お店のID）
// XやLINEにリンクを貼ったとき、お店の名前と画像がカードで出るようにする。
// 人が開いたときは、すぐ地図のそのお店（/#spot-ID）に移動する。
const PROJECT = "jpyc-map";
const API_KEY = "AIzaSyDOamphq-_lkGh9LNguNAokmlKSW3XbGoY"; // 公開して問題ない値（config.js と同じ）
const PREFS = ["北海道","青森県","岩手県","宮城県","秋田県","山形県","福島県","茨城県","栃木県","群馬県","埼玉県","千葉県","東京都","神奈川県","新潟県","富山県","石川県","福井県","山梨県","長野県","岐阜県","静岡県","愛知県","三重県","滋賀県","京都府","大阪府","兵庫県","奈良県","和歌山県","鳥取県","島根県","岡山県","広島県","山口県","徳島県","香川県","愛媛県","高知県","福岡県","佐賀県","長崎県","熊本県","大分県","宮崎県","鹿児島県","沖縄県"];
const IMG = { "飲食": "food", "カフェ・バー": "cafe", "小売・ショップ": "shop", "サービス": "svc", "宿泊・観光": "stay", "その他": "other" };
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const val = f => f ? (f.stringValue ?? f.integerValue ?? f.doubleValue ?? "") : "";

export async function onRequestGet({ params, request }) {
  const id = String(params.id || "");
  const origin = new URL(request.url).origin;
  const target = origin + "/#spot-" + encodeURIComponent(id);
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) return Response.redirect(origin + "/", 302);

  let spot = null;
  try {
    const mask = ["name", "cat", "pref", "addr", "st"].map(f => "mask.fieldPaths=" + f).join("&");
    const r = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/spots/${id}?key=${API_KEY}&${mask}`, { cf: { cacheTtl: 300, cacheEverything: true } });
    if (r.ok) { const j = await r.json(); spot = j.fields || null; }
  } catch {}

  let title = "ここ！JPYCツカエルMAP", desc = "JPYCで支払えるお店・場所を、みんなで日本地図に登録するマップ。", img = "all";
  if (spot && val(spot.name)) {
    const name = val(spot.name).slice(0, 60), cat = val(spot.cat), pref = PREFS[(+val(spot.pref) || 0) - 1] || "";
    const st = val(spot.st);
    title = `${name}｜JPYCツカエルMAP`;
    desc = `${pref ? pref + "・" : ""}${cat || "お店"}${st ? `（${st === "移転" ? "移転しました" : "臨時休業中"}）` : ""}。JPYCで払えるお店です。地図で場所を確かめられます。`;
    img = IMG[cat] || "other";
  }
  const image = `${origin}/og/${img}.jpg`;
  const html = `<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="JPYCツカエルMAP">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:url" content="${esc(origin + "/s/" + id)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(image)}">
<link rel="canonical" href="${esc(origin + "/s/" + id)}">
<meta http-equiv="refresh" content="0;url=${esc(target)}">
<script>location.replace(${JSON.stringify(target)})</script>
</head><body style="font-family:sans-serif;padding:24px"><p><a href="${esc(target)}">${esc(title)} を地図で見る</a></p></body></html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" } });
}
