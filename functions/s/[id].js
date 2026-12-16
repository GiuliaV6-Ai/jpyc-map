// お店ごとの紹介ページ（/s/お店のID）
// 検索エンジンや人が直接読めるように、お店の情報・口コミをそのままHTMLに書き出す。
// XやLINEにリンクを貼ったときは、お店の名前と画像がカードで出る。地図で見たい人は「地図で見る」から。
const PROJECT = "jpyc-map";
const API_KEY = "AIzaSyDOamphq-_lkGh9LNguNAokmlKSW3XbGoY"; // 公開して問題ない値（config.js と同じ）
const PREFS = ["北海道","青森県","岩手県","宮城県","秋田県","山形県","福島県","茨城県","栃木県","群馬県","埼玉県","千葉県","東京都","神奈川県","新潟県","富山県","石川県","福井県","山梨県","長野県","岐阜県","静岡県","愛知県","三重県","滋賀県","京都府","大阪府","兵庫県","奈良県","和歌山県","鳥取県","島根県","岡山県","広島県","山口県","徳島県","香川県","愛媛県","高知県","福岡県","佐賀県","長崎県","熊本県","大分県","宮崎県","鹿児島県","沖縄県"];
const SLUG = ["hokkaido","aomori","iwate","miyagi","akita","yamagata","fukushima","ibaraki","tochigi","gunma","saitama","chiba","tokyo","kanagawa","niigata","toyama","ishikawa","fukui","yamanashi","nagano","gifu","shizuoka","aichi","mie","shiga","kyoto","osaka","hyogo","nara","wakayama","tottori","shimane","okayama","hiroshima","yamaguchi","tokushima","kagawa","ehime","kochi","fukuoka","saga","nagasaki","kumamoto","oita","miyazaki","kagoshima","okinawa"];
const CATS = { "飲食": ["food", "🍴", "Restaurant"], "カフェ・バー": ["cafe", "☕", "CafeOrCoffeeShop"], "小売・ショップ": ["shop", "🏬", "Store"], "サービス": ["svc", "🤝", "LocalBusiness"], "医療・ヘルスケア": ["other", "🏥", "MedicalBusiness"], "治療院・ボディケア": ["other", "💆", "HealthAndBeautyBusiness"], "美容・サロン": ["other", "💇", "BeautySalon"], "宿泊・観光": ["stay", "🏨", "LodgingBusiness"], "神社・お寺": ["shrine", "⛩️", "PlaceOfWorship"], "その他": ["other", "📍", "LocalBusiness"] };
const RV_TAGS = { smooth: "⚡ スムーズに払えた", staff: "🙂 店員さんが慣れていた", qr: "📱 QRがすぐ出てきた", again: "🔁 また使いたい", perk: "🎁 特典・割引があった", newbie: "🔰 はじめてでも安心", slow: "⏳ 少し時間がかかった", asked: "💬 払い方を店員さんに聞いた" };
const WD = ["日", "月", "火", "水", "木", "金", "土"];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const val = f => f ? (f.stringValue ?? f.integerValue ?? f.doubleValue ?? f.booleanValue ?? (f.timestampValue ? Date.parse(f.timestampValue) : "")) : "";
const arr = f => (f && f.arrayValue && f.arrayValue.values || []).map(val);
const ymd = t => { const d = new Date(+t + 9 * 3600e3); return `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月${d.getUTCDate()}日`; };
const FS = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;

export async function onRequestGet({ params, request }) {
  const id = String(params.id || "");
  const origin = new URL(request.url).origin;
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) return Response.redirect(origin + "/", 302);
  const mapUrl = origin + "/#spot-" + encodeURIComponent(id);

  // 実在しない店舗の404と、Firestoreの一時障害を分ける。
  const cf = { cacheEverything: true, cacheTtlByStatus: { "200-299": 300, "400-599": -1 } };
  let missing = false, f = null;
  const reviewsTask = (async () => {
    try {
      const r = await fetch(`${FS}/spots/${id}/reviews?key=${API_KEY}&pageSize=50`, { cf });
      if (r.ok) return ((await r.json()).documents || []).map(d => d.fields || {});
    } catch {}
    return [];
  })();
  try {
    const r = await fetch(`${FS}/spots/${id}?key=${API_KEY}`, { cf });
    missing = r.status === 404;
    if (r.ok) f = (await r.json()).fields || null;
  } catch {}

  if (!missing && (!f || !val(f.name))) {
    const body = page({ origin, path: "/s/" + id, title: "店舗情報を一時的に読み込めません｜JPYCツカエルMAP",
      desc: "店舗情報を一時的に読み込めません。少し時間をおいて、もう一度お試しください。",
      body: `<h1>店舗情報を一時的に読み込めません</h1><p>少し時間をおいて、もう一度お試しください。</p><a class="go" href="/">地図へ戻る</a>` });
    return new Response(body, { status: 503, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "retry-after": "120" } });
  }
  if (missing) {
    return html(page({ origin, path: "/s/" + id, title: "見つかりませんでした｜JPYCツカエルMAP", desc: "このお店は見つかりませんでした。", noindex: true,
      body: `<h1>お店が見つかりませんでした</h1><p>削除されたか、リンクが間違っている可能性があります。</p><a class="go" href="/">地図でお店を探す</a>` }), 404);
  }

  const reviews = await reviewsTask;
  const s = {
    name: val(f.name).slice(0, 60), addr: val(f.addr), cat: val(f.cat) || "その他", how: val(f.how), note: val(f.note), url: val(f.url),
    pref: +val(f.pref) || 0, hours: val(f.hoursNote), open: val(f.open), close: val(f.close), closed: arr(f.closed).map(Number),
    st: val(f.st), stNote: val(f.stNote), mobile: val(f.mobile) === true, nets: arr(f.payNet), wallets: arr(f.wallets),
    ok: arr(f.ok).length, ng: arr(f.ng).length, okAt: val(f.okAt), ck: +val(f.ck) || 0, tu: +val(f.trialUntil) || 0, at: +val(f.at) || 0, lat: +val(f.lat), lng: +val(f.lng),
    ov: val(f.ov) === true, oc: val(f.oc) === true, promo: val(f.promo), promoUntil: +val(f.promoUntil) || 0, ig: /^[A-Za-z0-9._]{1,30}$/.test(val(f.ig)) ? val(f.ig) : "", xa: /^[A-Za-z0-9_]{1,15}$/.test(val(f.xa)) ? val(f.xa) : ""
  };
  const pref = PREFS[s.pref - 1] || "", c = CATS[s.cat] || CATS["その他"];
  const trEnd = s.tu > 0 && s.tu < Date.now();
  const trTxt = s.tu ? (trEnd ? "実証実験は終了しました" : `実証実験・${ymd(s.tu)}まで`) : "";
  const stText = [trTxt, s.st === "移転" ? "移転しました" : s.st ? "臨時休業中" : ""].filter(Boolean).join("／");
  const promoOn = s.promo && s.promoUntil > Date.now();
  const hours = [s.open && s.close ? `${s.open}〜${s.close}` : "", s.closed.length ? `定休日：${s.closed.map(i => WD[i]).join("・")}曜` : "", s.hours].filter(Boolean).join("　");

  // 口コミのまとめ（タグの数と、ひとことの新しい順）
  const tagCount = {};
  for (const r of reviews) for (const t of arr(r.tags)) if (RV_TAGS[t]) tagCount[t] = (tagCount[t] || 0) + 1;
  const tagHtml = Object.entries(tagCount).sort((a, b) => b[1] - a[1]).map(([t, n]) => `<span class="rt">${esc(RV_TAGS[t])} <b>${n}</b></span>`).join("");
  const texts = reviews.filter(r => val(r.text)).sort((a, b) => (+val(b.at) || 0) - (+val(a.at) || 0)).slice(0, 5);

  // 終了日と対象範囲を説明の冒頭に出し、通常の店舗と混同しない。
  const partial = /[（(]一部売場[）)]$/.test(s.name);
  const shopName = partial ? s.name.replace(/[（(]一部売場[）)]$/, "").trim() : s.name;
  let title, desc;
  if (s.st === "移転" || trEnd) {
    const state = s.st === "移転" ? "移転のお知らせ" : "JPYC決済の実証実験は終了";
    title = `${s.name}｜${state}｜JPYCツカエルMAP`;
    desc = `${s.name}：${stText}。近くのJPYC対応店は地図で探せます。`;
  } else if (s.tu) {
    title = `${s.name}でJPYCは使える？ 対象・支払い方法｜JPYCツカエルMAP`;
    const payment = [s.how && s.how !== "その他" && `払い方：${s.how}`, s.nets.length && `対応チェーン：${s.nets.join("・")}`, s.wallets.length && `対応ウォレット：${s.wallets.join("・")}`].filter(Boolean);
    desc = `${shopName}のJPYC決済実証実験は、${partial ? "一部売場のみ、" : ""}${ymd(s.tu)}までです。${s.st ? "臨時休業中。": ""}${payment.length ? payment.join("。") + "。" : "対象や支払い条件は店舗案内をご確認ください。"}`;
  } else {
    title = `${s.name}｜JPYCで払えるお店${pref ? `（${pref}）` : ""}｜JPYCツカエルMAP`;
    desc = `${s.name}${pref ? `（${pref}${s.cat ? "・" + s.cat : ""}）` : ""}はJPYCで支払えるお店です。${stText ? stText + "。" : ""}${s.how ? "払い方：" + s.how + "。" : ""}${s.ok ? `「ツカエタ」${s.ok}件。` : ""}住所・払い方・口コミを掲載。`;
  }
  const badge = s.ov ? `<span class="vb ov">✓ 店主確認済み</span>` : s.oc ? `<span class="vb oc">☑ お店に掲載確認済み</span>` : "";

  const body = `<p class="crumb"><a href="/area">都道府県・カテゴリ</a>${pref ? ` ＞ <a href="/area/${SLUG[s.pref - 1]}">${esc(pref)}</a>` : ""} ＞ ${esc(s.name)}</p>
<p class="k">ここ！JPYCツカエル！</p>
<h1>${esc(c[1])} ${esc(s.name)}</h1>
<p class="tags">${badge}<span class="tag">${esc(s.cat)}</span>${pref ? `<span class="tag">${esc(pref)}</span>` : ""}${s.mobile ? `<span class="tag">移動販売</span>` : ""}</p>
${stText ? `<p class="stb">${stText}${s.stNote ? `：${esc(s.stNote)}` : ""}</p>` : ""}
${promoOn ? `<p class="promo">🎁 ${esc(s.promo)}（${ymd(s.promoUntil)}まで）</p>` : ""}
${s.mobile ? `<p class="mob">🚚 移動販売のお店です。出店の日は、朝6時から営業時間つきで地図に「🚚 移動販売」と出ます。出店予定は地図のお店の看板で見られます。</p>` : ""}
<a class="go" href="${esc(mapUrl)}">🗺️ 地図で見る・JPYCで払う</a>
<dl class="info">
${s.addr ? `<dt>住所</dt><dd>${esc(s.addr)}</dd>` : ""}
${s.how ? `<dt>払い方</dt><dd>${esc(s.how)}</dd>` : ""}
${s.nets.length ? `<dt>使えるチェーン</dt><dd>${esc(s.nets.join("・"))}</dd>` : ""}
${s.wallets.length ? `<dt>払えるウォレット</dt><dd>${esc(s.wallets.join("・"))}</dd>` : ""}
${hours ? `<dt>営業時間</dt><dd>${esc(hours)}</dd>` : ""}
${s.url && /^https:\/\//.test(s.url) ? `<dt>お店のページ</dt><dd><a href="${esc(s.url)}" rel="nofollow ugc noopener" target="_blank">${esc(s.url.replace(/^https:\/\//, "").slice(0, 60))}</a></dd>` : ""}
${s.xa ? `<dt>X</dt><dd><a href="https://x.com/${esc(s.xa)}" rel="nofollow ugc noopener" target="_blank">@${esc(s.xa)}</a></dd>` : ""}
${s.ig ? `<dt>Instagram</dt><dd><a href="https://www.instagram.com/${esc(s.ig)}/" rel="nofollow ugc noopener" target="_blank">@${esc(s.ig)}</a></dd>` : ""}
${(() => { const c = Math.max(s.ok ? +s.okAt || 0 : 0, s.ck, s.at); return c ? `<dt>最終確認</dt><dd>${ymd(c)}</dd>` : ""; })()}
<dt>使えた報告</dt><dd>${s.ok ? `✅ ツカエタ ${s.ok}件${s.okAt ? `（最後：${ymd(s.okAt)}）` : ""}` : "まだありません"}${s.ng ? `／ツカエナカッタ ${s.ng}件` : ""}</dd>
${s.at ? `<dt>登録日</dt><dd>${ymd(s.at)}</dd>` : ""}
</dl>
${s.note ? `<p class="note">${esc(s.note.slice(0, 400))}</p>` : ""}
${s.lat && s.lng ? `<a class="go alt" href="https://www.google.com/maps/dir/?api=1&amp;destination=${s.lat},${s.lng}" target="_blank" rel="noopener">📍 ここへ行く（経路）</a>` : ""}
<h2>💬 口コミ${reviews.length ? `（${reviews.length}件）` : ""}</h2>
${reviews.length ? `<p class="rts">${tagHtml}</p>${texts.map(r => `<blockquote>${esc(val(r.text).slice(0, 200))}<cite>— ${esc(val(r.name).slice(0, 20) || "利用者")}${val(r.at) ? `・${ymd(val(r.at))}` : ""}</cite></blockquote>`).join("")}`
      : `<p class="empty">まだ口コミはありません。JPYCで払えたら、地図の看板から「ツカエタ」と口コミを残してください。</p>`}
<p class="small">口コミは、JPYCで払ったときの様子を次に行く人のために残すものです。お店の採点ではありません。</p>
<h2>🏪 お店の方へ</h2>
${s.ov ? `<p>このお店は、店主さんが管理しています。</p>` : `<p>店主さんは、オーナー申請をすると、情報の編集や口コミへの返信が無料でできるようになります。</p>
<a class="go alt" href="${esc(origin + "/#claim-" + encodeURIComponent(id))}">🏪 オーナー申請をする</a>`}
${pref ? `<h2>${esc(pref)}のJPYCが使えるお店</h2><p><a href="/area/${SLUG[s.pref - 1]}">${esc(pref)}のお店をもっと見る ›</a></p>` : ""}`;

  const ld = {
    "@context": "https://schema.org", "@type": c[2], name: s.name, url: origin + "/s/" + id, paymentAccepted: "JPYC",
    ...(s.addr ? { address: { "@type": "PostalAddress", streetAddress: s.addr, addressRegion: pref || undefined, addressCountry: "JP" } } : {}),
    ...(s.lat && s.lng ? { geo: { "@type": "GeoCoordinates", latitude: s.lat, longitude: s.lng } } : {}),
    ...((s.url && /^https:\/\//.test(s.url)) || s.ig || s.xa ? { sameAs: [s.url && /^https:\/\//.test(s.url) ? s.url : null, s.xa ? "https://x.com/" + s.xa : null, s.ig ? "https://www.instagram.com/" + s.ig + "/" : null].filter(Boolean) } : {})
  };
  const crumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "都道府県・カテゴリ", item: origin + "/area" },
    ...(pref ? [{ "@type": "ListItem", position: 2, name: pref, item: origin + "/area/" + SLUG[s.pref - 1] }] : []),
    { "@type": "ListItem", position: pref ? 3 : 2, name: s.name, item: origin + "/s/" + id }] };

  return html(page({ origin, path: "/s/" + id, title, desc, image: `${origin}/og/${c[0] === "shrine" ? "other" : c[0]}.jpg`, body,
    ld: [ld, crumbs], noindex: s.st === "移転" || trEnd }));
}

const html = (s, status = 200) => new Response(s, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" } });

function page({ origin, path, title, desc, image, body, ld = [], noindex }) {
  const url = origin + path, img = image || origin + "/og/all.jpg";
  return `<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(url)}">${noindex ? '\n<meta name="robots" content="noindex,follow">' : ""}
<meta property="og:type" content="website"><meta property="og:site_name" content="JPYCツカエルMAP">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(img)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:url" content="${esc(url)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${esc(img)}">
<link rel="icon" href="/icons/icon-192.png">
${ld.map(x => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, "\\u003c")}</script>`).join("\n")}
<style>
*{box-sizing:border-box}body{margin:0;font-family:"Hiragino Sans","Noto Sans JP",system-ui,sans-serif;color:#111;background:#fffdf3;line-height:1.7}
header{background:#ffd60a;border-bottom:3px solid #000;padding:12px 16px}header a{color:#000;text-decoration:none;font-weight:900}
main{max-width:640px;margin:0 auto;padding:16px}
h1{font-size:26px;line-height:1.35;margin:2px 0 6px}.k{color:#e8173a;font-weight:900;margin:12px 0 0}
.crumb{font-size:13px;margin:0}.crumb a{color:#333}
.tags{margin:0 0 8px}.tag{display:inline-block;font-size:12px;border:1px solid #000;border-radius:4px;padding:0 6px;margin:0 4px 4px 0;background:#fff8d6}
.vb{display:inline-block;font-size:12px;font-weight:800;border-radius:999px;padding:1px 9px;margin:0 6px 4px 0}.vb.ov{background:#1565c0;color:#fff}.vb.oc{background:#e3f0ff;color:#0d47a1;border:1px solid #90caf9}
.stb{background:#e8173a;color:#fff;font-weight:800;border:2px solid #000;border-radius:8px;padding:8px 12px}
.promo{background:#fff;border:2px solid #e8173a;border-radius:8px;padding:8px 12px;font-weight:700}
.mob{background:#fff7e6;border:2px dashed #ff8a00;border-radius:8px;padding:8px 12px;font-size:14px;line-height:1.6}
.go{display:block;text-align:center;background:#e8173a;color:#fff;font-weight:900;text-decoration:none;border:3px solid #000;border-radius:10px;padding:14px;margin:16px 0;box-shadow:4px 4px 0 #000;font-size:17px}
.go.alt{background:#fff;color:#000;font-size:15px;padding:11px}
.info{background:#fff;border:2px solid #000;border-radius:10px;padding:10px 14px;margin:16px 0;display:grid;grid-template-columns:auto 1fr;gap:6px 14px}
.info dt{font-weight:800;font-size:13px;color:#555;white-space:nowrap}.info dd{margin:0;word-break:break-word}
.note{white-space:pre-wrap;background:#fff;border-left:5px solid #ffd60a;padding:8px 12px}
h2{font-size:18px;margin:28px 0 8px;border-left:6px solid #ffd60a;padding-left:8px}
.rts{display:flex;flex-wrap:wrap;gap:6px}.rt{border:1px solid #bbb;border-radius:999px;padding:2px 10px;font-size:13px;background:#fff}.rt b{color:#e8173a}
blockquote{margin:10px 0;background:#fff;border:2px solid #000;border-radius:10px;padding:10px 14px}blockquote cite{display:block;font-size:12px;color:#666;font-style:normal;margin-top:4px}
.empty{background:#fff;border:2px dashed #999;border-radius:10px;padding:14px}.small{font-size:12px;color:#666}
footer{max-width:640px;margin:24px auto 0;padding:16px;font-size:12px;color:#555;border-top:2px solid #000}
</style></head><body>
<header><a href="/">ここ！JPYCツカエルMAP</a></header>
<main>${body}</main>
<footer><p><a href="/">地図で探す</a> ／ <a href="/area">都道府県・カテゴリから探す</a> ／ <a href="/guide">JPYCはじめてガイド</a> ／ <a href="/terms">利用規約</a></p>
<p>※ 本サービス（コンテンツ・作品等）はJPYC株式会社による公式コンテンツではありません。<br>※ 「JPYC」はJPYC株式会社の提供するステーブルコインです。<br>※ JPYC及びJPYCロゴは、JPYC株式会社の登録商標です。</p>
<p>掲載内容は利用者の登録によるものです。支払い方法や営業状況は、お出かけ前にお店へご確認ください。</p></footer>
</body></html>`;
}
