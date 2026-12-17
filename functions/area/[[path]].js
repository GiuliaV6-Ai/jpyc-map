// 都道府県別・カテゴリ別のお店一覧ページ（/area、/area/tokyo、/area/cat/food、/area/net）
// 検索エンジンや人が直接読めるように、お店の情報をそのままHTMLに書き出す。
// 地図アプリ（/）とは別の、軽い読み物ページ。
const PROJECT = "jpyc-map";
const API_KEY = "AIzaSyDOamphq-_lkGh9LNguNAokmlKSW3XbGoY"; // 公開して問題ない値（config.js と同じ）
const PREFS = ["北海道","青森県","岩手県","宮城県","秋田県","山形県","福島県","茨城県","栃木県","群馬県","埼玉県","千葉県","東京都","神奈川県","新潟県","富山県","石川県","福井県","山梨県","長野県","岐阜県","静岡県","愛知県","三重県","滋賀県","京都府","大阪府","兵庫県","奈良県","和歌山県","鳥取県","島根県","岡山県","広島県","山口県","徳島県","香川県","愛媛県","高知県","福岡県","佐賀県","長崎県","熊本県","大分県","宮崎県","鹿児島県","沖縄県"];
const SLUG = ["hokkaido","aomori","iwate","miyagi","akita","yamagata","fukushima","ibaraki","tochigi","gunma","saitama","chiba","tokyo","kanagawa","niigata","toyama","ishikawa","fukui","yamanashi","nagano","gifu","shizuoka","aichi","mie","shiga","kyoto","osaka","hyogo","nara","wakayama","tottori","shimane","okayama","hiroshima","yamaguchi","tokushima","kagawa","ehime","kochi","fukuoka","saga","nagasaki","kumamoto","oita","miyazaki","kagoshima","okinawa"];
const REGIONS = [["北海道・東北",0,7],["関東",7,14],["中部",14,23],["近畿",23,30],["中国",30,35],["四国",35,39],["九州・沖縄",39,47]];
const CATS = [["飲食","food","🍴"],["カフェ・バー","cafe","☕"],["小売・ショップ","shop","🏬"],["サービス","svc","🤝"],["医療・ヘルスケア","med","🏥"],["治療院・ボディケア","care","💆"],["美容・サロン","beauty","💇"],["宿泊・観光","stay","🏨"],["神社・お寺","shrine","⛩️"],["その他","other","📍"]];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const val = f => f ? (f.stringValue ?? f.integerValue ?? f.doubleValue ?? (f.booleanValue ?? "")) : "";
const arr = f => (f && f.arrayValue && f.arrayValue.values || []).map(val);

async function listAll(col, fields) {
  const out = []; let token = "";
  const mask = fields.map(f => "mask.fieldPaths=" + f).join("&");
  for (let i = 0; i < 10; i++) {
    const r = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/${col}?key=${API_KEY}&pageSize=300&${mask}${token ? "&pageToken=" + token : ""}`, { cf: { cacheTtl: 300, cacheEverything: true } });
    if (!r.ok) break;
    const j = await r.json();
    for (const d of j.documents || []) out.push({ id: d.name.split("/").pop(), f: d.fields || {} });
    if (!j.nextPageToken) break; token = j.nextPageToken;
  }
  return out;
}

const SPOT_F = ["name","addr","cat","how","note","pref","hoursNote","st","mobile","tags","payNet","wallets","okAt","ok","trialUntil"];
const toSpot = d => ({ id: d.id, name: val(d.f.name), addr: val(d.f.addr), cat: val(d.f.cat), how: val(d.f.how), note: val(d.f.note),
  pref: +val(d.f.pref) || 0, hours: val(d.f.hoursNote), st: val(d.f.st), mobile: val(d.f.mobile) === true, tags: val(d.f.tags), nets: arr(d.f.payNet), wallets: arr(d.f.wallets), okAt: d.f.okAt && d.f.okAt.timestampValue && arr(d.f.ok).length ? Date.parse(d.f.okAt.timestampValue) : 0 });

function page({ origin, path, title, desc, h1, lead, body, noindex, ld }) {
  const url = origin + path;
  return `<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(url)}">${noindex ? '\n<meta name="robots" content="noindex,follow">' : ""}
<meta property="og:type" content="website"><meta property="og:site_name" content="JPYCツカエルMAP">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(origin)}/og/card-20261217.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:url" content="${esc(url)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${esc(origin)}/og/card-20261217.jpg">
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
    return `<li><h3><a href="/s/${esc(s.id)}">${c ? c[2] + " " : ""}${esc(s.name)}</a></h3>
<p class="meta">${showPref && PREFS[s.pref - 1] ? `<span class="tag">${esc(PREFS[s.pref - 1])}</span>` : ""}<span class="tag">${esc(s.cat || "その他")}</span>${s.mobile ? `<span class="tag">移動販売</span>` : ""}${s.tu ? `<span class="tag">実証実験・${new Date(s.tu + 9 * 3600000).toISOString().slice(5, 10).replace("-", "/").replace(/^0/, "")}まで</span>` : ""}${st ? `<span class="st">${st}</span>` : ""}</p>
<p class="meta">${esc(s.addr)}</p>
${s.okAt ? `<p class="meta" style="color:#14532d;font-weight:700">✅ 最後に使えた：${new Date(s.okAt + 9 * 3600e3).toISOString().slice(0, 10).replace(/-0?/g, (m, i) => i === 4 ? "年" : "月").replace(/$/, "日")}</p>` : ""}
${s.hours ? `<p class="meta">営業時間：${esc(s.hours)}</p>` : ""}
${s.how ? `<p class="meta">払い方：${esc(s.how)}${s.nets.length ? "（" + esc(s.nets.join("・")) + "）" : ""}</p>` : ""}
${s.wallets.length ? `<p class="meta">払えるウォレット：${esc(s.wallets.join("・"))}</p>` : ""}
${s.tags ? `<p class="meta">キーワード：${esc(s.tags)}</p>` : ""}
${s.note ? `<p class="note">${esc(s.note.slice(0, 160))}</p>` : ""}
<p class="meta"><a href="/s/${esc(s.id)}">くわしく見る</a> ／ <a href="/#spot-${esc(s.id)}">地図で場所を見る</a></p></li>`;
  }).join("");
  const ld = { "@context": "https://schema.org", "@type": "ItemList", itemListElement: list.slice(0, 100).map((s, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "LocalBusiness", name: s.name, address: s.addr, url: origin + "/s/" + s.id } })) };
  return `<ul class="shops">${items}</ul><script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`;
}

const html = (s, status = 200) => new Response(s, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" } });

export async function onRequestGet({ params, request }) {
  const origin = new URL(request.url).origin;
  const seg = [].concat(params.path || []).map(s => String(s).toLowerCase());

  // ネットで使えるショップ
  if (seg[0] === "net") {
    const list = (await listAll("online", ["name","url","genre","note","payNet"])).map(d => ({ id: d.id, name: val(d.f.name), url: val(d.f.url), genre: val(d.f.genre), note: val(d.f.note), nets: arr(d.f.payNet) }))
      .filter(o => o.name && /^https:\/\//.test(o.url)).sort((a, b) => a.name.localeCompare(b.name, "ja"));
    const body = `<p class="crumb"><a href="/area">都道府県・カテゴリ</a> ＞ ネットで使える</p>
${list.length ? `<ul class="shops">${list.map(o => `<li><h3>${esc(o.name)}</h3><p class="meta"><span class="tag">${esc(o.genre || "その他")}</span>${o.nets.length ? esc(o.nets.join("・")) : ""}</p><p class="meta">${esc(new URL(o.url).hostname)}</p>${o.note ? `<p class="note">${esc(o.note)}</p>` : ""}<p class="meta"><a href="${esc(o.url)}" rel="nofollow noopener" target="_blank">ショップを開く</a>（リンク先は運営が確認していません。URLを確かめてからご利用ください）</p></li>`).join("")}</ul>` : `<p class="empty">まだ登録がありません。</p>`}
<a class="go" href="/">＋ ネットショップを登録する（無料）</a>`;
    return html(page({ origin, path: "/area/net", title: `JPYCで払えるネットショップ一覧（${list.length}件）｜JPYCツカエルMAP`, desc: `JPYCで支払えるネットショップ・ECサイト・オンラインサービスの一覧です。現在${list.length}件。`, h1: `JPYCで払えるネットショップ（${list.length}件）`, lead: "ネットショップ・ECサイト・オンラインサービスの一覧です。", body }));
  }

  const spots = (await listAll("spots", SPOT_F)).filter(d => !(+val(d.f.trialUntil) > 0 && +val(d.f.trialUntil) < Date.now())).map(d => ({ ...toSpot(d), tu: +val(d.f.trialUntil) || 0 })).filter(s => s.name);
  const byName = (a, b) => a.name.localeCompare(b.name, "ja");

  // 都道府県のページ
  if (seg.length === 1 && seg[0]) {
    const i = SLUG.indexOf(seg[0]);
    if (i < 0) return Response.redirect(origin + "/area", 302);
    const pref = PREFS[i], list = spots.filter(s => s.pref === i + 1).sort(byName);
    const cats = CATS.map(c => [c, list.filter(s => s.cat === c[0]).length]).filter(x => x[1]);
    const body = `<p class="crumb"><a href="/area">都道府県・カテゴリ</a> ＞ ${esc(pref)}</p>
${cats.length ? `<p class="meta">${cats.map(([c, n]) => `${c[2]} ${esc(c[0])} ${n}件`).join("　")}</p>` : ""}
<a class="go alt" href="/#pref-${i + 1}">${esc(pref)}を地図で見る</a>
${shopList(list, origin)}
${list.length ? `<a class="go" href="/?guide=shop">＋ ${esc(pref)}のお店を地図に登録する（無料）</a>` : ""}`;
    const short = pref === "北海道" ? "北海道" : pref.replace(/[都府県]$/, "");
    const ld = {"@context":"https://schema.org","@graph":[
      {"@type":"BreadcrumbList","itemListElement":[
        {"@type":"ListItem","position":1,"name":"JPYCツカエルMAP","item":origin+"/"},
        {"@type":"ListItem","position":2,"name":"都道府県から探す","item":origin+"/area"},
        {"@type":"ListItem","position":3,"name":pref,"item":origin+"/area/"+SLUG[i]}]},
      {"@type":"ItemList","name":`${short}でJPYCが使える店`,"numberOfItems":list.length,"itemListElement":list.map((s,n)=>({"@type":"ListItem","position":n+1,"name":s.name,"url":origin+"/s/"+s.id}))}]};
    return html(page({ origin, path: "/area/" + SLUG[i], title: `${short}でJPYCが使える店（${pref}・${list.length}件）｜JPYCツカエルMAP`, desc: `${short}でJPYCが使える店の一覧です（${pref}）。現在${list.length}件。住所・払い方を確かめて、地図で場所を見られます。`, noindex: !list.length, h1: `${pref}でJPYCが使えるお店（${list.length}件）`, lead: "", body, ld }));
  }

  // カテゴリのページ
  if (seg[0] === "cat" && seg[1]) {
    const c = CATS.find(x => x[1] === seg[1]);
    if (!c) return Response.redirect(origin + "/area", 302);
    const list = spots.filter(s => s.cat === c[0]).sort((a, b) => a.pref - b.pref || byName(a, b));
    const body = `<p class="crumb"><a href="/area">都道府県・カテゴリ</a> ＞ ${esc(c[0])}</p>${shopList(list, origin, { showPref: true })}${list.length ? `<a class="go" href="/?guide=shop">＋ お店を地図に登録する（無料）</a>` : ""}`;
    return html(page({ origin, path: "/area/cat/" + c[1], title: c[1]==="shrine"?`JPYCで納められる神社・お寺（${list.length}件）｜JPYCツカエルMAP`:`JPYCが使える${c[0]}のお店（${list.length}件）｜JPYCツカエルMAP`, desc: c[1]==="shrine"?`お賽銭・御朱印・授与品などにJPYCが使える神社・お寺の一覧です。現在${list.length}件。`:`JPYCで支払える「${c[0]}」のお店の一覧です。現在${list.length}件。`, noindex: !list.length, h1: c[1]==="shrine"?`⛩️ JPYCで納められる神社・お寺（${list.length}件）`:`${c[2]} JPYCが使える「${c[0]}」（${list.length}件）`, lead: "", body }));
  }

  // 入り口（/area）
  if (seg.length) return Response.redirect(origin + "/area", 302);
  const cnt = PREFS.map((_, i) => spots.filter(s => s.pref === i + 1).length);
  const np = cnt.filter(Boolean).length;
  const body = `<a class="go alt" href="/">地図で探す</a><p>JPYCを使うのがはじめての方は <a href="/guide">JPYCはじめてガイド</a> をどうぞ。</p>
<h2>都道府県から探す</h2>
${REGIONS.map(([r, a, b]) => `<h3 style="font-size:15px;margin:12px 0 6px">${r}</h3><ul class="grid">${PREFS.slice(a, b).map((p, k) => { const i = a + k; return cnt[i] ? `<li><a href="/area/${SLUG[i]}">${esc(p)}<b>${cnt[i]}</b></a></li>` : `<li><a href="/area/${SLUG[i]}" style="border-style:dashed;color:#888">${esc(p)}</a></li>`; }).join("")}</ul>`).join("")}
<h2>カテゴリから探す</h2>
<ul class="grid">${CATS.map(c => `<li><a href="/area/cat/${c[1]}">${c[2]} ${esc(c[0])}<b>${spots.filter(s => s.cat === c[0]).length}</b></a></li>`).join("")}<li><a href="/area/net">🛍️ ネットで使える</a></li></ul>
<a class="go" href="/?guide=shop">＋ お店を地図に登録する（無料）</a>`;
  const areaItems = PREFS.map((p, i) => ({ p, n: cnt[i], slug: SLUG[i] })).filter(x => x.n);
  const areaLd = {"@context":"https://schema.org","@graph":[
    {"@type":"BreadcrumbList","itemListElement":[
      {"@type":"ListItem","position":1,"name":"JPYCツカエルMAP","item":origin+"/"},
      {"@type":"ListItem","position":2,"name":"都道府県から探す","item":origin+"/area"}]},
    {"@type":"ItemList","name":"都道府県からJPYCが使える店を探す","numberOfItems":areaItems.length,"itemListElement":areaItems.map((x,n)=>({"@type":"ListItem","position":n+1,"name":x.p,"url":origin+"/area/"+x.slug}))}]};
  return html(page({ origin, path: "/area", title: "JPYCが使える店を都道府県から探す｜JPYCツカエルMAP", desc: `JPYCが使える店を、東京など都道府県とカテゴリから探せます。現在${spots.length}か所・${np}都道府県。`, h1: "JPYCが使えるお店を探す", lead: `都道府県やカテゴリを選ぶと、JPYCで払えるお店の一覧が見られます。現在 <b>${spots.length}</b> か所・<b>${np}</b> 都道府県。`, body, ld: areaLd }));
}
