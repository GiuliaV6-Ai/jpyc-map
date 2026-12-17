// 都道府県別・カテゴリ別のお店一覧ページ（/area、/area/tokyo、/area/cat/food、/area/online）
// 検索エンジンや人が直接読めるように、お店の情報をそのままHTMLに書き出す。
// 一覧はエッジにキャッシュする。Firestore が失敗した 0件は保存せず、前回の成功分を出す。
import { loadCatalog, visibleSpots, withEdgeCache, NO_STORE, PUBLIC_CACHE } from "../_lib/shops.js";
const PREFS = ["北海道","青森県","岩手県","宮城県","秋田県","山形県","福島県","茨城県","栃木県","群馬県","埼玉県","千葉県","東京都","神奈川県","新潟県","富山県","石川県","福井県","山梨県","長野県","岐阜県","静岡県","愛知県","三重県","滋賀県","京都府","大阪府","兵庫県","奈良県","和歌山県","鳥取県","島根県","岡山県","広島県","山口県","徳島県","香川県","愛媛県","高知県","福岡県","佐賀県","長崎県","熊本県","大分県","宮崎県","鹿児島県","沖縄県"];
const SLUG = ["hokkaido","aomori","iwate","miyagi","akita","yamagata","fukushima","ibaraki","tochigi","gunma","saitama","chiba","tokyo","kanagawa","niigata","toyama","ishikawa","fukui","yamanashi","nagano","gifu","shizuoka","aichi","mie","shiga","kyoto","osaka","hyogo","nara","wakayama","tottori","shimane","okayama","hiroshima","yamaguchi","tokushima","kagawa","ehime","kochi","fukuoka","saga","nagasaki","kumamoto","oita","miyazaki","kagoshima","okinawa"];
const REGIONS = [["北海道・東北",0,7],["関東",7,14],["中部",14,23],["近畿",23,30],["中国",30,35],["四国",35,39],["九州・沖縄",39,47]];
const CATS = [["飲食","food","🍴"],["カフェ・バー","cafe","☕"],["小売・ショップ","shop","🏬"],["サービス","svc","🤝"],["医療・ヘルスケア","med","🏥"],["治療院・ボディケア","care","💆"],["美容・サロン","beauty","💇"],["宿泊・観光","stay","🏨"],["神社・お寺","shrine","⛩️"],["その他","other","📍"]];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function page({ origin, path, title, desc, h1, lead, body, noindex, ld }) {
  const url = origin + path;
  return `<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(url)}">
<meta name="robots" content="${noindex ? "noindex,follow" : "index,follow"}">
<meta property="og:type" content="website"><meta property="og:site_name" content="JPYCツカエルMAP">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="https://jpyc-map.pages.dev/og/card-20261217.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:url" content="${esc(url)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="https://jpyc-map.pages.dev/og/card-20261217.jpg">
<link rel="icon" href="/icons/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="theme-color" content="#ffd60a">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="ツカエルMAP">
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>` : ""}
<style>
*{box-sizing:border-box}body{margin:0;font-family:"Hiragino Sans","Noto Sans JP",system-ui,sans-serif;color:#111;background:#fffdf3;line-height:1.7}
header{background:#ffd60a;border-bottom:3px solid #000;padding:12px 16px}header a{color:#000;text-decoration:none;font-weight:900}
main{max-width:760px;margin:0 auto;padding:16px}h1{font-size:24px;line-height:1.35;margin:8px 0}
.lead{margin:0 0 16px;color:#333}.crumb{font-size:13px;margin:0 0 4px}.crumb a{color:#333}
.go{display:block;text-align:center;background:#e8173a;color:#fff;font-weight:900;text-decoration:none;border:2px solid #000;border-radius:10px;padding:12px;margin:16px 0;box-shadow:3px 3px 0 #000}
.go.alt{background:#fff;color:#000}
h2{font-size:18px;margin:24px 0 8px;border-left:6px solid #ffd60a;padding-left:8px}
.grid{display:flex;flex-wrap:wrap;gap:8px;padding:0;margin:0;list-style:none}
.grid a{display:inline-block;border:2px solid #000;border-radius:8px;padding:6px 10px;background:#fff;color:#000;text-decoration:none;font-weight:700}
.grid a b{color:#e8173a;margin-left:4px}.grid span{display:inline-block;border:2px dashed #bbb;border-radius:8px;padding:6px 10px;color:#999}
.shops{list-style:none;padding:0;margin:0}.shops li{background:#fff;border:2px solid #000;border-radius:10px;padding:12px 14px;margin:0 0 10px}
.shops h3{margin:0 0 4px;font-size:17px}.shops h3 a{color:#000}.meta{font-size:14px;color:#333;margin:0}.tag{display:inline-block;font-size:12px;border:1px solid #000;border-radius:4px;padding:0 6px;margin-right:4px;background:#fff8d6}
.st{color:#c00;font-weight:700}.note{font-size:14px;margin:6px 0 0;white-space:pre-wrap}
.empty{background:#fff;border:2px dashed #999;border-radius:10px;padding:16px}
footer{max-width:760px;margin:24px auto 0;padding:16px;font-size:12px;color:#555;border-top:2px solid #000}
.tip{background:#fff;border:3px solid #000;border-radius:12px;padding:14px;margin:18px 0;box-shadow:4px 4px 0 #000}
.tip label{display:block;font-weight:800;font-size:14px;margin:0 0 10px}
.tip input,.tip textarea{display:block;width:100%;margin-top:4px;font:inherit;padding:8px 10px;border:2px solid #000;border-radius:8px;background:#fff}
.tip .hp{position:absolute;left:-9999px;width:1px;height:1px}
.tip .err{color:#c00;font-weight:700;min-height:1.2em}
.tip .thanks{font-weight:800}
</style></head><body>
<header><a href="/">ここ！JPYCツカエルMAP</a></header>
<main>${h1 ? `<h1>${esc(h1)}</h1>` : ""}${lead ? `<p class="lead">${lead}</p>` : ""}${body}</main>
<footer><p><a href="/area">都道府県・カテゴリから探す</a> ／ <a href="/">地図で探す</a> ／ <a href="/guide">JPYCはじめてガイド</a> ／ <a href="/terms">利用規約</a></p>
<p>※ 本サービス（コンテンツ・作品等）はJPYC株式会社による公式コンテンツではありません。<br>※ 「JPYC」はJPYC株式会社の提供するステーブルコインです。<br>※ JPYC及びJPYCロゴは、JPYC株式会社の登録商標です。</p>
<p>掲載内容は利用者の登録によるものです。支払い方法や営業状況は、お出かけ前にお店へご確認ください。</p></footer>
<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "70cec470b04446c6943365e98f567f1c"}'></script>
</body></html>`;
}

function shopList(list, origin, { showPref } = {}) {
  if (!list.length) return `<p class="empty">まだ登録がありません。JPYCで払えるお店を知っていたら、地図に登録してみませんか？（無料）</p><a class="go" href="/?guide=shop">＋ お店を地図に登録する（無料）</a>`;
  const items = list.map(s => {
    const c = CATS.find(x => x[0] === s.cat);
    const st = s.st === "移転" ? "移転しました" : s.st ? "臨時休業中" : "";
    const nets = s.nets || [], wallets = s.wallets || [];
    const title = `${c ? c[2] + " " : ""}${esc(s.name)}`;
    const head = s.id ? `<h3><a href="/s/${esc(s.id)}">${title}</a></h3>` : `<h3>${title}</h3>`;
    const area = SLUG[s.pref - 1] ? `/?area=${SLUG[s.pref - 1]}` : "/";
    const links = s.id
      ? `<a href="/s/${esc(s.id)}">くわしく見る</a> ／ <a href="/#spot-${esc(s.id)}">地図で場所を見る</a>`
      : `<a href="${area}">地図でこのエリアを見る</a>`;
    return `<li>${head}
<p class="meta">${showPref && PREFS[s.pref - 1] ? `<span class="tag">${esc(PREFS[s.pref - 1])}</span>` : ""}<span class="tag">${esc(s.cat || "その他")}</span>${s.mobile ? `<span class="tag">移動販売</span>` : ""}${s.tu ? `<span class="tag">実証実験・${new Date(s.tu + 9 * 3600000).toISOString().slice(5, 10).replace("-", "/").replace(/^0/, "")}まで</span>` : ""}${st ? `<span class="st">${st}</span>` : ""}</p>
<p class="meta">${esc(s.addr)}</p>
${s.okAt ? `<p class="meta" style="color:#14532d;font-weight:700">✅ 最後に使えた：${new Date(s.okAt + 9 * 3600e3).toISOString().slice(0, 10).replace(/-0?/g, (m, i) => i === 4 ? "年" : "月").replace(/$/, "日")}</p>` : ""}
${s.hours ? `<p class="meta">営業時間：${esc(s.hours)}</p>` : ""}
${s.how ? `<p class="meta">払い方：${esc(s.how)}${nets.length ? "（" + esc(nets.join("・")) + "）" : ""}</p>` : ""}
${wallets.length ? `<p class="meta">払えるウォレット：${esc(wallets.join("・"))}</p>` : ""}
${s.tags ? `<p class="meta">キーワード：${esc(s.tags)}</p>` : ""}
${s.note ? `<p class="note">${esc(s.note.slice(0, 160))}</p>` : ""}
<p class="meta">${links}</p></li>`;
  }).join("");
  const ld = { "@context": "https://schema.org", "@type": "ItemList", itemListElement: list.slice(0, 100).map((s, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "LocalBusiness", name: s.name, address: s.addr, ...(s.id ? { url: origin + "/s/" + s.id } : {}) } })) };
  return `<ul class="shops">${items}</ul><script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`;
}

const html = (s, status = 200, cacheControl = PUBLIC_CACHE) => new Response(s, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": cacheControl, "cdn-cache-control": cacheControl === NO_STORE ? "no-store" : "public, s-maxage=600, stale-while-revalidate=86400" } });
const shortName = pref => pref === "北海道" ? pref : pref.replace(/[都府県]$/, "");
function areaLinks(counts, current) {
  const bits = PREFS.map((p, i) => ({ p, n: counts[i], slug: SLUG[i] })).filter(x => x.n && x.slug !== current)
    .map(x => `<li><a href="/area/${x.slug}">${esc(shortName(x.p))}<b>${x.n}</b></a></li>`).join("");
  const net = current === "online" ? "" : `<li><a href="/area/online">🛍️ ネット</a></li>`;
  return `<h2>ほかのエリア</h2><ul class="grid">${bits}${net}<li><a href="/area">すべてのエリア</a></li></ul>`;
}
function tipSection() {
  return `<section class="tip" id="found">
<h2>お店見つけた！</h2>
<p>ログインは要りません。店名と、エリア・住所かお店のURLのどちらかを入れるだけです。</p>
<form id="foundF">
<label>店名（必須）<input name="name" maxlength="60" required placeholder="例：カフェ○○"></label>
<label>エリア・住所<input name="place" maxlength="120" placeholder="例：東京都渋谷区、または駅名"></label>
<label>お店のURL / Xの投稿URL<input name="url" maxlength="200" inputmode="url" placeholder="https://"></label>
<label>ひとことメモ（任意）<textarea name="note" maxlength="200" rows="2" placeholder="対応チェーンや、使った感想"></textarea></label>
<input class="hp" name="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
<p class="err" id="foundE" role="alert"></p>
<button class="go" type="submit">このお店を教える</button>
</form>
<div id="foundOk" hidden>
<p class="thanks">教えてくれてありがとう。運営が内容を確かめてから、地図に載せます。</p>
<a class="go" href="/">地図に戻る</a>
<button type="button" class="go alt" id="foundMore">もう1件教える</button>
</div>
</section>
<script>
(function(){
  var f=document.getElementById("foundF"),ok=document.getElementById("foundOk"),err=document.getElementById("foundE");
  document.getElementById("foundMore").onclick=function(){f.reset();ok.hidden=true;f.hidden=false;err.textContent="";var n=f.querySelector("[name=name]");if(n)n.focus()};
  f.addEventListener("submit",function(e){
    e.preventDefault();
    var name=f.name.value.trim(),place=f.place.value.trim(),url=f.url.value.trim(),note=f.note.value.trim();
    if(f.hp.value){f.hidden=true;ok.hidden=false;return}
    if(!name){err.textContent="店名を入れてください";return}
    if(!place&&!url){err.textContent="エリア・住所か、お店のURLのどちらかを入れてください";return}
    if(url&&!/^https:\\/\\/\\S+\\.\\S+$/.test(url)){err.textContent="URLは https:// から入れてください";return}
    var btn=f.querySelector("button");btn.disabled=true;err.textContent="";
    fetch("https://jpyc-x-login.ryobute27.workers.dev/tip",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({name:name.slice(0,60),place:(place||"URLを参照").slice(0,120),note:("[お店見つけた] "+note).trim().slice(0,300),url:url.slice(0,200),hp:"",kind:"found"})})
      .then(function(r){if(r.status===429)throw new Error("続けて送られています。しばらくしてからもう一度お試しください");if(!r.ok)throw new Error("送れませんでした。電波の良いところでもう一度お試しください");f.hidden=true;ok.hidden=false})
      .catch(function(ex){err.textContent=ex.message||"送れませんでした"})
      .then(function(){btn.disabled=false});
  });
})();
</script>`;
}

function packed(response, opts = {}) {
  return { cacheable: !!opts.cacheable, failed: !!opts.failed, response };
}
function redirectTo(origin, path) {
  return packed(new Response(null, { status: 302, headers: { location: origin + path, "cache-control": NO_STORE, "cdn-cache-control": "no-store" } }));
}
function view(htmlString, cacheable) {
  return packed(html(htmlString, 200, cacheable ? PUBLIC_CACHE : NO_STORE), { cacheable });
}
function unavailable(origin, path) {
  const body = `<p class="empty">お店の情報をいま読み込めませんでした。しばらくしてからもう一度開くか、<a href="/">地図</a>から探してください。</p>`;
  return packed(new Response(page({ origin, path, title: "読み込めませんでした｜JPYCツカエルMAP", desc: "お店の一覧をいま読み込めませんでした。", noindex: true, h1: "お店の一覧を読み込めませんでした", lead: "", body }), {
    status: 503,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": NO_STORE, "cdn-cache-control": "no-store", "retry-after": "120" },
  }), { failed: true });
}
function needsData(seg) {
  if (seg[0] === "online") return true;
  if (seg[0] === "cat") return !!CATS.find(x => x[1] === seg[1]);
  if (seg.length === 1 && seg[0]) return SLUG.indexOf(seg[0]) >= 0;
  return seg.length === 0;
}

export async function onRequestGet({ params, request }) {
  const origin = new URL(request.url).origin;
  const seg = [].concat(params.path || []).map(s => String(s).toLowerCase());
  if (seg[0] === "net") return Response.redirect(origin + "/area/online", 301);
  const cache = globalThis.caches && globalThis.caches.default;
  const now = Date.now();
  const url = new URL(request.url);
  url.search = "";
  url.hash = "";
  return withEdgeCache(cache, url.origin + url.pathname, now, () => renderArea({ origin, seg, cache, now }));
}

async function renderArea({ origin, seg, cache, now }) {
  if (!needsData(seg)) return redirectTo(origin, "/area");
  const loaded = await loadCatalog({ cache, fetchImpl: globalThis.fetch, origin, now });
  if (!loaded.ok) return unavailable(origin, "/area" + (seg.length ? "/" + seg.join("/") : ""));
  const spots = visibleSpots(loaded.catalog, now);
  const byName = (a, b) => a.name.localeCompare(b.name, "ja");

  // ネットで使えるショップ
  if (seg[0] === "online") {
    const list = loaded.catalog.online.slice().sort(byName);
    const counts = PREFS.map((_, i) => spots.filter(s => s.pref === i + 1).length);
    const body = `<p class="crumb"><a href="/">JPYCツカエルMAP</a> ＞ <a href="/area">エリア</a> ＞ ネット</p>
<a class="go" href="/?area=online">ネットのお店を地図で開く</a>
${list.length ? `<ul class="shops">${list.map(o => `<li><h3>${esc(o.name)}</h3><p class="meta"><span class="tag">${esc(o.genre || "その他")}</span>${o.nets.length ? esc(o.nets.join("・")) : ""}</p><p class="meta">${esc(new URL(o.url).hostname)}</p>${o.note ? `<p class="note">${esc(o.note)}</p>` : ""}<p class="meta"><a href="${esc(o.url)}" rel="nofollow noopener" target="_blank">ショップを開く</a>（リンク先は運営が確認していません。URLを確かめてからご利用ください）</p></li>`).join("")}</ul>` : `<p class="empty">まだ登録がありません。</p>`}
${areaLinks(counts, "online")}
${tipSection()}
<a class="go alt" href="/?guide=shop">＋ ネットショップを登録する（無料）</a>`;
    const ld = {"@context":"https://schema.org","@graph":[
      {"@type":"BreadcrumbList","itemListElement":[
        {"@type":"ListItem","position":1,"name":"JPYCツカエルMAP","item":origin+"/"},
        {"@type":"ListItem","position":2,"name":"エリアから探す","item":origin+"/area"},
        {"@type":"ListItem","position":3,"name":"ネットのお店","item":origin+"/area/online"}]},
      {"@type":"ItemList","name":"ネットでJPYCが使える店","numberOfItems":list.length,"itemListElement":list.slice(0,100).map((o,n)=>({"@type":"ListItem","position":n+1,"name":o.name,"url":o.url}))}]};
    return view(page({ origin, path: "/area/online", title: `ネットでJPYCが使える店（${list.length}件）｜JPYCツカエルMAP`, desc: `JPYCが使えるネットショップ・オンラインサービスの一覧です。現在${list.length}件。地図のネット一覧からも開けます。`, noindex: !list.length, h1: `ネットでJPYCが使える店（${list.length}件）`, lead: "お店のサイトでJPYCが使えるネットショップです。リンク先は運営が確認していません。", body, ld }), list.length > 0);
  }

  // 都道府県のページ
  if (seg.length === 1 && seg[0]) {
    const i = SLUG.indexOf(seg[0]);
    if (i < 0) return redirectTo(origin, "/area");
    const pref = PREFS[i], list = spots.filter(s => s.pref === i + 1).sort(byName);
    if (!list.length && spots.length) return redirectTo(origin, "/area");
    const cats = CATS.map(c => [c, list.filter(s => s.cat === c[0]).length]).filter(x => x[1]);
    const counts = PREFS.map((_, k) => spots.filter(s => s.pref === k + 1).length);
    const short = shortName(pref);
    const body = `<p class="crumb"><a href="/">JPYCツカエルMAP</a> ＞ <a href="/area">エリア</a> ＞ ${esc(pref)}</p>
${cats.length ? `<p class="meta">${cats.map(([c, n]) => `${c[2]} ${esc(c[0])} ${n}件`).join("　")}</p>` : ""}
<a class="go" href="/?area=${SLUG[i]}">${esc(short)}の地図を開く</a>
${shopList(list, origin)}
${areaLinks(counts, SLUG[i])}
${tipSection()}
${list.length ? `<a class="go alt" href="/?guide=shop">＋ ${esc(pref)}のお店を地図に登録する（無料）</a>` : ""}`;
    const ld = {"@context":"https://schema.org","@graph":[
      {"@type":"BreadcrumbList","itemListElement":[
        {"@type":"ListItem","position":1,"name":"JPYCツカエルMAP","item":origin+"/"},
        {"@type":"ListItem","position":2,"name":"都道府県から探す","item":origin+"/area"},
        {"@type":"ListItem","position":3,"name":pref,"item":origin+"/area/"+SLUG[i]}]},
      {"@type":"ItemList","name":`${short}でJPYCが使える店`,"numberOfItems":list.length,"itemListElement":list.map((s,n)=>({"@type":"ListItem","position":n+1,"name":s.name,"url":origin+"/s/"+s.id}))}]};
    return view(page({ origin, path: "/area/" + SLUG[i], title: `${short}でJPYCが使える店（${pref}・${list.length}件）｜JPYCツカエルMAP`, desc: `${short}でJPYCが使える店の一覧です（${pref}）。現在${list.length}件。住所・払い方を確かめて、地図で場所を見られます。`, noindex: !list.length, h1: `${pref}でJPYCが使えるお店（${list.length}件）`, lead: "", body, ld }), list.length > 0);
  }

  // カテゴリのページ
  if (seg[0] === "cat" && seg[1]) {
    const c = CATS.find(x => x[1] === seg[1]);
    if (!c) return redirectTo(origin, "/area");
    const list = spots.filter(s => s.cat === c[0]).sort((a, b) => a.pref - b.pref || byName(a, b));
    const body = `<p class="crumb"><a href="/area">都道府県・カテゴリ</a> ＞ ${esc(c[0])}</p>${shopList(list, origin, { showPref: true })}${list.length ? `<a class="go" href="/?guide=shop">＋ お店を地図に登録する（無料）</a>` : ""}`;
    return view(page({ origin, path: "/area/cat/" + c[1], title: c[1]==="shrine"?`JPYCで納められる神社・お寺（${list.length}件）｜JPYCツカエルMAP`:`JPYCが使える${c[0]}のお店（${list.length}件）｜JPYCツカエルMAP`, desc: c[1]==="shrine"?`お賽銭・御朱印・授与品などにJPYCが使える神社・お寺の一覧です。現在${list.length}件。`:`JPYCで支払える「${c[0]}」のお店の一覧です。現在${list.length}件。`, noindex: !list.length, h1: c[1]==="shrine"?`⛩️ JPYCで納められる神社・お寺（${list.length}件）`:`${c[2]} JPYCが使える「${c[0]}」（${list.length}件）`, lead: "", body }), list.length > 0);
  }

  // 入り口（/area）
  if (seg.length) return redirectTo(origin, "/area");
  const cnt = PREFS.map((_, i) => spots.filter(s => s.pref === i + 1).length);
  const np = cnt.filter(Boolean).length;
  const body = `<a class="go" href="/">地図で探す</a><p>JPYCを使うのがはじめての方は <a href="/guide">JPYCはじめてガイド</a> をどうぞ。</p>
<h2>エリアから探す</h2>
${REGIONS.map(([r, a, b]) => { const bits = PREFS.slice(a, b).map((p, k) => { const i = a + k; return cnt[i] ? `<li><a href="/area/${SLUG[i]}">${esc(shortName(p))}<b>${cnt[i]}</b></a></li>` : ""; }).join(""); return bits ? `<h3 style="font-size:15px;margin:12px 0 6px">${r}</h3><ul class="grid">${bits}</ul>` : ""; }).join("")}
<h2>カテゴリから探す</h2>
<ul class="grid">${CATS.map(c => { const n = spots.filter(s => s.cat === c[0]).length; return n ? `<li><a href="/area/cat/${c[1]}">${c[2]} ${esc(c[0])}<b>${n}</b></a></li>` : ""; }).join("")}<li><a href="/area/online">🛍️ ネットで使える</a></li></ul>
${tipSection()}
<a class="go alt" href="/?guide=shop">＋ お店を地図に登録する（無料）</a>`;
  const areaItems = PREFS.map((p, i) => ({ p, n: cnt[i], slug: SLUG[i] })).filter(x => x.n);
  const areaLd = {"@context":"https://schema.org","@graph":[
    {"@type":"BreadcrumbList","itemListElement":[
      {"@type":"ListItem","position":1,"name":"JPYCツカエルMAP","item":origin+"/"},
      {"@type":"ListItem","position":2,"name":"都道府県から探す","item":origin+"/area"}]},
    {"@type":"ItemList","name":"都道府県からJPYCが使える店を探す","numberOfItems":areaItems.length,"itemListElement":areaItems.map((x,n)=>({"@type":"ListItem","position":n+1,"name":x.p,"url":origin+"/area/"+x.slug}))}]};
  return view(page({ origin, path: "/area", title: "JPYCが使える店を都道府県から探す｜JPYCツカエルMAP", desc: `JPYCが使える店を、東京など都道府県とカテゴリから探せます。現在${spots.length}か所・${np}都道府県。`, noindex: !spots.length, h1: "JPYCが使えるお店を探す", lead: `都道府県やカテゴリを選ぶと、JPYCで払えるお店の一覧が見られます。現在 <b>${spots.length}</b> か所・<b>${np}</b> 都道府県。`, body, ld: areaLd }), spots.length > 0);
}
