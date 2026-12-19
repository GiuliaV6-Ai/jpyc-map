import { tsukaetaShareText, stampBookShareText, xPostUrl } from "./share-sbt.js?v=2";
import { paintPop, popPageUrl, popChains } from "./pop-card.js?v=1";
import { normCat, categoryViews } from "./cat.js?v=1";
import { countIsReady } from "./count-ready.js?v=1";
import { filterShops, mapFilterState, clearedMapFilters, LIST_FILTER_IDS } from "./filter.js?v=1";
const ICON={"bell": "<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M6 16.5V11a6 6 0 0 1 12 0v5.5l1.8 1.8H4.2z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M9.8 20.3a2.3 2.3 0 0 0 4.4 0\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.3\" stroke-linecap=\"round\"/></svg>", "moon": "<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/></svg>", "sun": "<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"4.2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.3\"/><path d=\"M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8\" stroke=\"currentColor\" stroke-width=\"2.3\" stroke-linecap=\"round\"/></svg>"};
const FB_VER="10.12.2";
const CATS=["飲食","カフェ・バー","小売・ショップ","サービス","医療・ヘルスケア","治療院・ボディケア","美容・サロン","宿泊・観光","神社・お寺","その他"];
const GENRES=["総合通販サイト","ファッション","食品・飲料","デジタル・ソフト","本・音楽・エンタメ","雑貨・ホビー","サービス","Web3・NFT","ギフト券・プリペイド","寄付・応援","その他"];
// ネットのお店で「その他」のまま残っていた店。名前と店のページを見て、既存のジャンルへ寄せる（保存データは次に編集したとき新しいジャンルになる）
const GENRE_FIX={"2jW6dW4yiTnL5cMqRrwV":"ファッション","6V2xHq8XqVwd1P3j4F5m":"雑貨・ホビー","UqpWA84ODCXUMLqkqb6y":"雑貨・ホビー","aQ5A3GP9VdbPqzd3fKDt":"食品・飲料"};
const fixGenre=o=>{const g=GENRE_FIX[o.id];return g&&g!==o.genre?{...o,genre:g}:o};
const CAT_STYLE={"飲食":["#e53935","🍴"],"カフェ・バー":["#8d5524","☕"],"小売・ショップ":["#1e88e5","🏬"],"サービス":["#8e24aa","🤝"],"医療・ヘルスケア":["#0277bd","🏥"],"治療院・ボディケア":["#2e7d32","💆"],"美容・サロン":["#d81b60","💇"],"宿泊・観光":["#00897b","🏨"],"神社・お寺":["#d84315","⛩️"],"オンライン":["#546e7a","💻"],"その他":["#757575","📍"]};
const catSt=c=>CAT_STYLE[c]||CAT_STYLE["その他"];
const HOWS=["店頭でQR・アドレス提示","Rejiレジ（金額入りQR）","請求書・送金","ECサイト決済","その他"];
const NETS=["Ethereum","Polygon","Avalanche","Kaia"];
const PREFS=["北海道","青森県","岩手県","宮城県","秋田県","山形県","福島県","茨城県","栃木県","群馬県","埼玉県","千葉県","東京都","神奈川県","新潟県","富山県","石川県","福井県","山梨県","長野県","岐阜県","静岡県","愛知県","三重県","滋賀県","京都府","大阪府","兵庫県","奈良県","和歌山県","鳥取県","島根県","岡山県","広島県","山口県","徳島県","香川県","愛媛県","高知県","福岡県","佐賀県","長崎県","熊本県","大分県","宮崎県","鹿児島県","沖縄県"];
const AREA_SLUG=["hokkaido","aomori","iwate","miyagi","akita","yamagata","fukushima","ibaraki","tochigi","gunma","saitama","chiba","tokyo","kanagawa","niigata","toyama","ishikawa","fukui","yamanashi","nagano","gifu","shizuoka","aichi","mie","shiga","kyoto","osaka","hyogo","nara","wakayama","tottori","shimane","okayama","hiroshima","yamaguchi","tokushima","kagawa","ehime","kochi","fukuoka","saga","nagasaki","kumamoto","oita","miyazaki","kagoshima","okinawa"];
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm=s=>String(s||"").normalize("NFKC").replace(/\s+/g,"");
const RV_TAGS=[["smooth","⚡","スムーズに払えた"],["staff","🙂","店員さんが慣れていた"],["qr","📱","QRがすぐ出てきた"],["again","🔁","また使いたい"],["perk","🎁","特典・割引があった"],["newbie","🔰","はじめてでも安心"],["slow","⏳","少し時間がかかった"],["asked","💬","払い方を店員さんに聞いた"]];
const RV_RP=["失礼・攻撃的な内容","事実と違う・JPYCと関係ない","個人情報が書かれている","宣伝・いたずら","その他"];
const RV=Object.fromEntries(RV_TAGS.map(t=>[t[0],t]));
let rvOff=false,rvSpot=null;const rvCache=new Map();// id -> 口コミの配列
const rvMs=x=>x&&typeof x.toMillis==="function"?x.toMillis():(+x||0);
let CITY={},spots=[],rawSpots=[],me=null,admin=false,fb=null,editing=null,tmp=null,spotsLoaded=false;
let remotePending=false,gotAuthoritative=false,countTimedOut=false;
const markers=new Map();
let msgT;const say=(t,ms=2800)=>{const m=$("msg");m.textContent=t;m.style.display="block";clearTimeout(msgT);msgT=setTimeout(()=>m.style.display="none",ms)};

CATS.forEach(c=>{$("fc").add(new Option(c,c));$("iC").add(new Option(c,c))});
$("cats").innerHTML=CATS.map(c=>`<button type="button" data-cat="${c}" aria-pressed="false"><i style="background:${catSt(c)[0]}" aria-hidden="true">${catSt(c)[1]}</i><span>${c}</span></button>`).join("");
$("cats").addEventListener("click",e=>{const b=e.target.closest("[data-cat]");if(!b)return;$("fc").value=$("fc").value===b.dataset.cat?"":b.dataset.cat;$("fc").dispatchEvent(new Event("input"))});
HOWS.forEach(h=>$("iH").add(new Option(h,h)));
PREFS.forEach((p,i)=>$("fp").add(new Option(p,i+1)));
let cityP=null;const loadCity=()=>cityP||(cityP=fetch("cities.json").then(r=>r.json()).then(j=>CITY=j).catch(()=>{cityP=null}));// 住所の自動入力のときだけ読む

// ---- 地図（地理院タイル）
const FAR_Z=14;
const ymd=t=>{const d=new Date(t);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
// 画面全体が拡大されないようにする（ピンチやCtrl+ホイールは地図だけを拡大。看板やメニューの大きさは変わらない）
document.addEventListener("wheel",e=>{if(e.ctrlKey)e.preventDefault()},{passive:false});
["gesturestart","gesturechange","gestureend"].forEach(t=>document.addEventListener(t,e=>e.preventDefault()));
// ホイールはカーソル位置ではなく画面の中心を拡大する。半ズームの端数でカーソル基準にすると、
// 1px未満のずれが拡大のたびに倍になり、見ていた場所が左や海のほうへ流れていく。
const map=L.map("map",{minZoom:5,maxZoom:18,zoomSnap:.5,scrollWheelZoom:"center",maxBounds:[[18,118],[50,158]]}).setView([37.2,137.5],5);
const GSI='<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener">地理院タイル</a>';
const BASES={
  "地図":L.tileLayer("https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png",{maxZoom:18,attribution:GSI}),
  "淡い地図":L.tileLayer("https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png",{maxZoom:18,attribution:GSI}),
  "航空写真":L.tileLayer("https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/{z}/{x}/{y}.jpg",{maxZoom:18,attribution:GSI+"（写真）"}),
};
let baseName="淡い地図";try{const b=localStorage.getItem("jpyc-base");if(b&&BASES[b]&&(b!=="地図"||localStorage.getItem("jpyc-base-v")==="2"))baseName=b;localStorage.setItem("jpyc-base-v","2")}catch{}// 淡い地図を標準に（以前の「地図」は一度だけ淡い地図へ）
BASES[baseName].addTo(map);
// 現在地へ移動するボタン（ズームの下）
const LocateC=L.Control.extend({options:{position:"topleft"},onAdd(){
  const d=L.DomUtil.create("div","leaflet-bar locB");d.innerHTML='<a href="#" role="button" id="locB" title="現在地へ移動" aria-label="現在地へ移動">◎</a>';
  L.DomEvent.disableClickPropagation(d);L.DomEvent.on(d.firstChild,"click",e=>{L.DomEvent.preventDefault(e);goHere()});return d}});
new LocateC().addTo(map);
// よく使う絞り込みを地図の上に
const MCHIPS=[["open","🟢","今営業中"],["promo","🎁","キャンペーン"],["sched","📅","出店予定"],["fav","★","お気に入り"],["new","🆕","新着"]];
const MCHIP_SUB={open:"営業時間中のお店・営業中の移動販売",promo:"JPYC払いの特典があるお店",sched:"移動販売の出店予定があるお店",fav:"☆を付けたお店",new:"この2週間に登録（ネットも）"};
// 地図の「絞る」の件数（ほかの絞り込みは見ずに、そのボタンだけで数える）
function mMatch(s,mo){return (mo==="open"&&(isLive(s)||openState(s).k==="op"))||(mo==="fav"&&favs.has(s.id))||(mo==="new"&&isNew(s))||(mo==="promo"&&promoOn(s))||(mo==="sched"&&schedOf(s).length>0)}
function mCount(mo){let n=spots.filter(s=>mMatch(s,mo)).length;if(mo==="new"){try{n+=onlineList.filter(isNew).length}catch{}}return n}
// チェーン・払い方ボタンの件数（ほかの絞り込みは見ずに、そのボタンだけで数える）
function mapMenuCounts(){const m=$("mcM");if(!m)return;
  for(const b of m.querySelectorAll("[data-mcnn]")){const n=spots.filter(s=>(s.payNet||[]).includes(b.dataset.mcnn)).length;b.textContent=spots.length?n:"";b.parentElement.classList.toggle("zero",!!spots.length&&!n)}
  for(const b of m.querySelectorAll("[data-mchn]")){const n=spots.filter(s=>s.how===b.dataset.mchn).length;b.textContent=spots.length?n:"";b.parentElement.classList.toggle("zero",!!spots.length&&!n)}}
// メニューが画面の下（スマホの一覧バー）からはみ出さないように、高さの上限を決めて中をスクロールさせる
function fitMenu(){const m=$("mcM");if(!m||m.hidden)return;m.style.maxHeight="";
  const top=m.getBoundingClientRect().top;let bottom=map.getContainer().getBoundingClientRect().bottom;
  const side=document.querySelector("aside.side");if(side&&innerWidth<=860){const st=side.getBoundingClientRect().top;if(st>top&&st<bottom)bottom=st}
  m.style.maxHeight=Math.max(160,Math.floor(bottom-top-10))+"px"}
window.addEventListener("resize",()=>{try{fitMenu()}catch{}});
// 地図の「✕」「絞り込みを解除」：よく使う絞り込み・チェーン・払い方をまとめて外す
function clearMapFilters(){const c=clearedMapFilters();$("fm").value=c.fm;$("fn").value=c.fn;$("fh").value=c.fh;
  try{localStorage.setItem("jpyc-chain",c.fn)}catch{}
  $("fm").dispatchEvent(new Event("input"));try{chainUI()}catch{}try{fltCount()}catch{}
  say("すべてのお店を表示しています",2000)}
const ChipsC=L.Control.extend({options:{position:"topleft"},onAdd(){
  const d=L.DomUtil.create("div","mchips");d.id="mchips";
  d.innerHTML=`<span class="mcTW"><button type="button" id="mcT" aria-expanded="false" aria-controls="mcM"><span aria-hidden="true">🔍</span><span id="mcL">絞る</span><span class="mcA" aria-hidden="true">▾</span></button><button type="button" id="mcX" data-m="" hidden aria-label="絞り込みを解除" title="絞り込みを解除">✕</button></span><div class="mcM" id="mcM" hidden><p class="mcH">地図に出すお店を選ぶ</p>`+MCHIPS.map(([v,i,t])=>`<button type="button" data-m="${v}" aria-pressed="false"><span class="mcI" aria-hidden="true">${i}</span><span class="mcTx"><span>${t}</span><small>${MCHIP_SUB[v]}</small></span><b class="mcN" data-mn="${v}" translate="no"></b></button>`).join("")
    // 対応チェーン・払い方は、一覧の絞り込み（#fn・#fh）と同じ値をここで選べるようにする
    +`<p class="mcS" id="mcNs">対応チェーン</p><div class="mcP" role="group" aria-labelledby="mcNs">`+NETS.map(n=>`<button type="button" data-mcn="${n}" aria-pressed="false"><span translate="no">${n}</span><b class="mcN" data-mcnn="${n}" translate="no"></b></button>`).join("")+`</div>`
    +`<p class="mcS" id="mcHs">払い方</p><div class="mcP" role="group" aria-labelledby="mcHs">`+HOWS.map(h=>`<button type="button" data-mch="${esc(h)}" aria-pressed="false"><span>${esc(h)}</span><b class="mcN" data-mchn="${esc(h)}" translate="no"></b></button>`).join("")+`</div>`
    +`<button type="button" data-m="" class="mcAll" hidden><span>✕ 絞り込みを解除</span></button></div>`;
  L.DomEvent.disableClickPropagation(d);L.DomEvent.disableScrollPropagation(d);
  const close=()=>{$("mcM").hidden=true;$("mcT").setAttribute("aria-expanded","false")};
  d.addEventListener("click",e=>{
    if(e.target.closest("#mcT")){const o=$("mcM").hidden;if(o){for(const b of $("mcM").querySelectorAll("[data-mn]")){const n=mCount(b.dataset.mn);b.textContent=n;b.parentElement.classList.toggle("zero",!n)}mapMenuCounts()}$("mcM").hidden=!o;$("mcT").setAttribute("aria-expanded",String(o));if(o)fitMenu();return}
    // チェーン・払い方のボタンは、押してもメニューを閉じずに組み合わせられるようにする（もう一度押すと外れる）
    const cb=e.target.closest("[data-mcn]");
    if(cb){const v=cb.dataset.mcn;$("fn").value=$("fn").value===v?"":v;$("fn").dispatchEvent(new Event("change",{bubbles:true}));$("fn").dispatchEvent(new Event("input",{bubbles:true}));return}
    const hb=e.target.closest("[data-mch]");
    if(hb){const v=hb.dataset.mch;$("fh").value=$("fh").value===v?"":v;$("fh").dispatchEvent(new Event("input",{bubbles:true}));
      if($("fh").value){const n=filtered().length;say(n?`${v}：${n}か所を表示しています`:`${v}のお店は、いまはありません`,3000)}else say("すべてのお店を表示しています",2000);return}
    const b=e.target.closest("[data-m]");if(!b)return;close();
    if(!b.dataset.m){clearMapFilters();return}
    $("fm").value=b.dataset.m&&b.dataset.m===$("fm").value?"":b.dataset.m;$("fm").dispatchEvent(new Event("input"));
    const mo=$("fm").value;if(!mo){say("すべてのお店を表示しています",2000);return}
    const fl=filtered(),n=fl.length,lb=(b.querySelector(".mcTx>span")||b.lastElementChild).textContent.trim();
    // 選んだお店が画面の外にあっても見えるように、地図を合わせる
    if(n){try{map.fitBounds(L.latLngBounds(fl.map(x=>[x.lat,x.lng])).pad(.3),{maxZoom:15})}catch{}}
    if(mo==="new"){let nn=0;try{nn=onlineList.filter(isNew).length}catch{}
      say(n||nn?`新着：地図のお店 ${n}か所・ネットのお店 ${nn}件`:"この2週間に登録されたお店はありません",3500);
      if(nn)setTimeout(openNew,n?900:200);return}
    say(n?`${lb}：${n}か所を表示しています`:`${lb}のお店は、いまはありません`,3000)});
  map.on("click movestart",close);return d}});
new ChipsC().addTo(map);
// 看板の吹き出しは、地図の拡大・縮小や中身で大きさが変わらないよう幅を固定する（画面が狭いときだけ縮める）
const POPW=()=>Math.max(220,Math.min(280,map.getSize().x-60));
// 看板は header.top の下端から、下の一覧バー（または地図の下端）までのあいだに収める。
// くわしくが長くても中だけスクロールし、吹き出し全体が地図の見える範囲より高くならない。
function popupBand(){
  const mr=map.getContainer().getBoundingClientRect();
  const header=document.querySelector("header.top");
  const hb=header?header.getBoundingClientRect().bottom:mr.top;
  const top=Math.max(mr.top,hb);
  let bottom=mr.bottom;
  const side=document.querySelector("aside.side");
  if(side){
    const sr=side.getBoundingClientRect();
    if(sr.width>0&&sr.height>24&&sr.top>top+40&&sr.top<bottom)bottom=sr.top;
  }
  return {top,bottom};
}
function headerOverlap(){
  const mr=map.getContainer().getBoundingClientRect();
  return Math.max(0,Math.round(popupBand().top-mr.top));
}
const popPad=()=>{const mob=map.getSize().x<=600;return {top:headerOverlap()+16,bottom:mob?28:20,left:mob?12:52,right:mob?12:48}};
// 中身の最大の高さ。枠の分と、吹き出しの下にある看板の針が地図の中に残る分を引く。
// 針が地図の外に出ると、ズーム5では看板ごと閉じてしまう。超えた中身はスクロールする。
const POP_CHROME=40,ANCHOR_GAP=76,TOP_GAP=16,BOTTOM_KEEP=28;
const popMaxH=()=>{const b=popupBand();return Math.max(120,Math.floor(b.bottom-b.top-TOP_GAP-BOTTOM_KEEP-ANCHOR_GAP-POP_CHROME))};
function popupOpts(){
  const pad=popPad();
  let right=pad.right;
  const layers=document.querySelector(".leaflet-control-layers");
  if(layers){
    const mr=map.getContainer().getBoundingClientRect(),lr=layers.getBoundingClientRect();
    if(lr.width>24)right=Math.max(right,Math.round(mr.right-lr.left+16));
  }
  return {minWidth:POPW(),maxWidth:POPW(),maxHeight:popMaxH(),autoPan:true,keepInView:false,
    autoPanPadding:[Math.max(pad.left,right),pad.top],
    autoPanPaddingTopLeft:[pad.left,pad.top],
    autoPanPaddingBottomRight:[right,pad.bottom]};
}
function applyPopupPad(pp){if(!pp)return;Object.assign(pp.options,popupOpts())}
function headerLimit(){
  const h=document.querySelector("header.top");
  return (h?h.getBoundingClientRect().bottom:0)+16;
}
// 閉じるボタンを header.top の下、画面内、右上の地図切り替えに重ならない位置へ動かす量。ズームは変えない。
function popupNudge(p){
  if(!p||!p._container||!map.hasLayer(p))return {dx:0,dy:0};
  const btn=p._container.querySelector(".leaflet-popup-close-button")||p._container;
  const br=btn.getBoundingClientRect();
  const margin=8;
  let dy=0,dx=0;
  const limit=headerLimit();
  if(br.top<limit)dy=br.top-limit;
  // 下への移動（dyが負）は、看板の針が地図の下端を越えないところまで。
  if(dy<0&&p._latlng){
    const room=map.getSize().y-BOTTOM_KEEP-map.latLngToContainerPoint(p._latlng).y;
    if(room<=2)dy=0;else if(dy<-room)dy=-room;
  }
  const mr=map.getContainer().getBoundingClientRect();
  const minLeft=Math.max(margin,mr.left+margin),maxRight=Math.min(innerWidth-margin,mr.right-margin);
  if(br.left<minLeft)dx=br.left-minLeft;
  else if(br.right>maxRight)dx=br.right-maxRight;
  const layers=document.querySelector(".leaflet-control-layers");
  if(layers){
    const lr=layers.getBoundingClientRect();
    const hit=lr.width>8&&lr.height>8&&br.right>lr.left+1&&br.left<lr.right&&br.bottom>lr.top&&br.top<lr.bottom;
    if(hit)dx=br.right-(lr.left-margin);
  }
  return {dx,dy};
}
// 北の端の看板は、ズーム5だと maxBounds の北限が地図の半分より上になく、下へずらす移動が戻される。
// 閉じるボタンがヘッダーの下に入る分だけ、上側（必要なら左右）の制限を広げる。ズームは変えない。
function relaxMaxBoundsForPan(dx,dy){
  const raw=map.options.maxBounds;
  if(!raw||(Math.abs(dx)<1&&Math.abs(dy)<1))return;
  const b=L.latLngBounds(raw),z=map.getZoom(),view=map.getPixelBounds(),pad=36;
  const min=view.min.add([dx,dy]),max=view.max.add([dx,dy]);
  const limMin=map.project(b.getNorthWest(),z),limMax=map.project(b.getSouthEast(),z);
  let north=b.getNorth(),south=b.getSouth(),west=b.getWest(),east=b.getEast(),changed=false;
  if(min.y<limMin.y-0.5){
    const lat=map.unproject(L.point(limMin.x,min.y-pad),z).lat;
    if(lat>north&&lat<84){north=lat;changed=true}
  }
  if(max.y>limMax.y+0.5){
    const lat=map.unproject(L.point(limMax.x,max.y+pad),z).lat;
    if(lat<south&&lat>-84){south=lat;changed=true}
  }
  if(min.x<limMin.x-0.5){
    const lng=map.unproject(L.point(min.x-pad,limMin.y),z).lng;
    if(lng<west){west=Math.max(-179,lng);changed=true}
  }
  if(max.x>limMax.x+0.5){
    const lng=map.unproject(L.point(max.x+pad,limMax.y),z).lng;
    if(lng>east){east=Math.min(179,lng);changed=true}
  }
  if(changed)map.setMaxBounds([[south,west],[north,east]]);
}
function coverPopupRoom(p){
  const n=popupNudge(p),slack=96;
  relaxMaxBoundsForPan(n.dx+Math.sign(n.dx)*slack,n.dy+Math.sign(n.dy)*slack);
}
// 閉じるボタンの実位置を見て、ヘッダーの下まで滑らかにずらす。進行中の移動が終わるのを待ってから測る。ズームは変えない。
function panBelowHeader(p,attempt){
  if(!p||!p._container||!map.hasLayer(p))return;
  coverPopupRoom(p);
  attempt=attempt||0;
  if(map._panAnim&&map._panAnim._inProgress&&attempt<12){
    clearTimeout(panBelowHeader._wait);
    panBelowHeader._wait=setTimeout(()=>panBelowHeader(p,attempt+1),80);
    return;
  }
  const n=popupNudge(p);
  if(Math.abs(n.dx)<2&&Math.abs(n.dy)<2)return;
  const z=map.getZoom();
  const token=++panBelowHeader._tok;
  map.panBy([Math.round(n.dx),Math.round(n.dy)],{animate:true,duration:.35});
  if(map.getZoom()!==z)map.setZoom(z);
  clearTimeout(panBelowHeader._t);
  panBelowHeader._t=setTimeout(()=>{
    if(token!==panBelowHeader._tok)return;
    if(!p||!p._container||!map.hasLayer(p))return;
    if(map._panAnim&&map._panAnim._inProgress){panBelowHeader(p);return}
    const rest=popupNudge(p);
    if(Math.abs(rest.dx)<2&&Math.abs(rest.dy)<2)return;
    coverPopupRoom(p);
    const z2=map.getZoom();
    map.panBy([Math.round(rest.dx),Math.round(rest.dy)],{animate:false});
    if(map.getZoom()!==z2)map.setZoom(z2);
  },560);
}
function fitPopup(){
  const p=map._popup;if(!p||!p._container||!map.hasLayer(p))return;
  applyPopupPad(p);
  try{p._updateLayout();p._updatePosition()}catch{}
  panBelowHeader(p);
}
let popupFitting=0;
function wireFold(dts,p){
  dts.forEach(dt=>{
    if(dt._foldWired)return;dt._foldWired=1;
    const sum=dt.querySelector("summary");if(sum)sum.addEventListener("click",ev=>ev.stopPropagation());
    dt.addEventListener("toggle",()=>{
      if(popupFitting)return;
      const mc=map.getContainer(),se=document.scrollingElement,st=se?se.scrollTop:0;
      refitPopup(p);
      mc.scrollTop=0;mc.scrollLeft=0;if(se)se.scrollTop=st;
    });
  });
}
function refitPopup(p){
  if(!p||!p._container||popupFitting)return;
  popupFitting=1;
  try{
    applyPopupPad(p);
    p._updateLayout();
    p._updatePosition();
    coverPopupRoom(p);
    panBelowHeader(p);
  }catch{}
  setTimeout(()=>{popupFitting=0},80);
}
map.on("popupopen",e=>{
  applyPopupPad(e.popup);
  coverPopupRoom(e.popup);
  const el=e.popup.getElement();
  if(el)wireFold([...el.querySelectorAll("details.more,details.schMore")],e.popup);
  setTimeout(()=>fitPopup(),80);
  setTimeout(()=>fitPopup(),420);
  setTimeout(()=>fitPopup(),900);
});
map.on("resize",()=>{setTimeout(fitPopup,200)});
map.on("resize",()=>{for(const mk of markers.values()){const pp=mk.getPopup&&mk.getPopup();if(pp)applyPopupPad(pp)}
  const op=map._popup;if(op&&map.hasLayer(op)){applyPopupPad(op);try{op._updateLayout();op._updatePosition()}catch{}}});
// トップの想いカード：たたんだら次からもたたんだまま
{const c=$("enC"),x=$("enX");if(c&&x){const fold=v=>{c.classList.toggle("fold",v);x.textContent=v?"ひらく":"たたむ";x.setAttribute("aria-expanded",String(!v))};
  fold(lsGet("jpyc-en-fold",false)===true);x.onclick=()=>{const v=!c.classList.contains("fold");fold(v);lsSet("jpyc-en-fold",v)}}}
// 地図のすみのBOくん：押すと豆知識・使い方のコツを話す
const BO_TIPS=[
  "やあ、BOくんだよ。ここは「JPYCで、縁がつながる地図」。押すたびに、豆知識や使い方のコツを話すよ。",
  "ツカエルMAPは、お客さんとお店、お客さんどうし、お店どうしが、JPYCの縁でつながる地図だよ。",
  "JPYCは、1JPYC＝1円の日本円ステーブルコインだよ。",
  "お店で使えたら、看板の「ツカエタ」を押してね。スタンプ帳にスタンプがたまるよ。",
  "払う前に、お店がどのチェーンで受け取れるか確かめよう。看板に書いてあるよ。",
  "送金には、チェーンごとの手数料（ガス代）がかかることがあるよ。そのチェーンの通貨を少し用意しておくと安心。",
  "送ったJPYCは取り消せないよ。送り先のアドレスは、最初と最後の数文字を見比べて確かめよう。",
  "「JPYCをあげる」というDMや、ウォレットの秘密の言葉（シードフレーズ）を聞いてくる人には、ぜったいに教えちゃだめだよ。",
  "看板の「ここへ行く」を押すと、地図アプリで道順が出るよ。",
  "「近くのお店（現在地）」を押すと、近い順に並ぶよ。",
  "おみくじは1日1回。今日の運勢と、ありがたいひとことを授けるよ。",
  "スタンプ帳の「制覇マップ」で、JPYCを使った都道府県が赤くなるよ。全部うめられるかな？",
  "キッチンカーや屋台は、看板が「営業中！」になっているときに行こう。",
  "電波が弱いところでも、前に見た地図とお店は見られるよ。",
  "文字が小さいときは「文字：標準」を押すと大きくなるよ。",
  "行きつけのお店がまだJPYC未対応なら、「お店にJPYCをおすすめ」でカードを作って見せてみよう。",
  "お店の人なら、いちばん下の「店主の方へ」から、かんたんに看板を立てられるよ。"];
let boTipI=0,boTipT=0;
const BoC=L.Control.extend({options:{position:"bottomleft"},onAdd(){
  const d=L.DomUtil.create("div","boc");d.innerHTML='<button type="button" id="boBtn" aria-label="BOくんのひとこと" title="BOくんのひとこと"><picture><source srcset="bo-face.avif" type="image/avif"><img src="bo-face.webp?v=2" alt="" width="52" height="52"></picture></button><p class="boSay" id="boSay" role="status" hidden></p>';
  L.DomEvent.disableClickPropagation(d);L.DomEvent.disableScrollPropagation(d);return d}});
new BoC().addTo(map);
function boSay(i){const b=$("boSay");b.textContent=BO_TIPS[i];b.hidden=false;b.classList.remove("in");void b.offsetWidth;b.classList.add("in");clearTimeout(boTipT);boTipT=setTimeout(()=>{b.hidden=true},12000)}
$("boBtn").onclick=()=>{$("today").hidden=true;boTipI=boTipI%(BO_TIPS.length-1)+1;boSay(boTipI);
  // 今日の案内に出すことがあれば、吹き出しの下に開くボタンを添える
  try{if(todayItems().length){$("boSay").insertAdjacentHTML("beforeend",'<span class="beB"><button type="button" class="beX" data-botoday>今日の案内を見る</button></span>')}}catch{}};
// ---- BOくんの今日の案内：☆のお店・見守る都道府県・近くのお店から、今日あなたに関係あることを1枚にまとめる
const todayBox=document.createElement("section");todayBox.className="today";todayBox.id="today";todayBox.hidden=true;todayBox.setAttribute("aria-labelledby","tdH");
todayBox.innerHTML=`<div class="tdHd"><picture><source srcset="bo-face.avif" type="image/avif"><img src="bo-face.webp?v=2" alt="" width="36" height="36"></picture><h2 id="tdH">BOくんの今日の案内</h2><button type="button" id="tdX" aria-label="閉じる">×</button></div><ul id="tdL"></ul><p class="tdTip" id="tdTip"></p><div class="tdB"><button type="button" class="btn alt" id="tdNear">📍 近くのお店を見る</button><button type="button" class="btn alt" id="tdOm">おみくじ</button></div>`;
$("map").appendChild(todayBox);L.DomEvent.disableClickPropagation(todayBox);L.DomEvent.disableScrollPropagation(todayBox);
function todayItems(){
  const L=[],t=ymd(Date.now()),fav=spots.filter(s=>favs.has(s.id)&&!stOn(s));
  for(const s of fav){if(!s.mobile)continue;
    if(isLive(s))L.push({k:"今ここで営業中",s,d:hm(s.liveUntil)+"まで"});
    else{const x=schedOf(s).find(x=>x.d===t);if(x)L.push({k:"今日の出店",s,d:(schedTime(x)+" "+x.p).trim()})}}
  for(const s of fav)if(promoOn(s))L.push({k:"キャンペーン中",s,d:s.promo});
  for(const s of fav){const o=openState(s);if(o.k==="op")L.push({k:"☆ 営業中",s,d:o.label})}
  if(nearFrom)filtered().filter(s=>!stOn(s)).map(s=>[s,distM(nearFrom,s)]).filter(x=>x[1]<1500).sort((a,b)=>a[1]-b[1]).slice(0,2).forEach(([s,d])=>L.push({k:"近くのお店",s,d:kmTxt(d)}));
  if(watch.size){const wk=Date.now()-7*864e5,nw=spots.filter(s=>watch.has(+s.pref)&&s.at&&ms(s.at)>wk&&!stOn(s)).sort((a,b)=>ms(b.at)-ms(a.at));if(nw.length)L.push({k:"見守り中の県の新着",s:nw[0],d:nw.length>1?`ほか${nw.length-1}件`:""})}
  const seen=new Set();return L.filter(x=>{const key=x.s.id;if(seen.has(key))return false;seen.add(key);return true}).slice(0,5)}
function openToday(auto){
  const L=todayItems();
  const extra=[];const om=lsGet("jpyc-omikuji",null);if(!om||om.d!==todayKey())extra.push('<li class="ac"><button type="button" data-tdo="om"><span class="tk">今日</span><b>おみくじがまだです</b><span class="td2">BOくんのひとことを引いてみよう</span></button></li>');
  $("tdL").innerHTML=L.map(x=>`<li><button type="button" data-td="${esc(x.s.id)}"><span class="tk">${esc(x.k)}</span><b translate="no">${esc(x.s.name)}</b>${x.d?`<span class="td2" translate="no">${esc(x.d)}</span>`:""}</button></li>`).join("")+extra.join("");
  if(!L.length)$("tdL").insertAdjacentHTML("afterbegin",`<li><p class="tdEm">${favs.size||watch.size?"今日は、☆のお店や見守り中の県からのお知らせはありません。":"お店に☆を付けたり、「お店が増えたらお知らせ」で都道府県を選んだりすると、ここに今日のあなた向けの情報が出ます。"}</p></li>`);
  boTipI=boTipI%(BO_TIPS.length-1)+1;$("tdTip").textContent=BO_TIPS[boTipI];
  $("tdNear").hidden=!!nearFrom;$("today").hidden=false;if(!auto)$("tdX").focus()}
$("tdX").onclick=()=>{$("today").hidden=true};
$("tdL").addEventListener("click",e=>{const b=e.target.closest("[data-td]");if(b){const s=spots.find(x=>x.id===b.dataset.td);$("today").hidden=true;if(s)focusSpot(s);return}
  if(e.target.closest('[data-tdo="om"]')){$("today").hidden=true;openOmikuji()}});
$("tdNear").onclick=()=>{$("today").hidden=true;$("nearQ").click()};$("tdOm").onclick=()=>{$("today").hidden=true;openOmikuji()};
map.on("click",()=>{$("today").hidden=true});
// 1日1回、知らせることがあるときだけ自動で開く
let todayDone=false;
function todayAuto(){if(todayDone||!spots.length)return;todayDone=true;setTimeout(()=>{
  if(lsGet("jpyc-today","")===todayKey()||document.querySelector(".sheet.open")||!$("boSay").hidden&&$("boSay").textContent===BO_TIPS[0])return;
  if(!todayItems().length)return;lsSet("jpyc-today",todayKey());openToday(true)},3500)}
$("boSay").onclick=e=>{
  if(e.target.closest("[data-botoday]")){$("boSay").hidden=true;openToday();return}
  const a=e.target.closest("[data-boadd],[data-bonear],[data-invite],[data-bowatch]");
  if(a&&a.dataset.invite!==undefined)openInvite();
  if(a&&a.dataset.bowatch){const [la,ln]=a.dataset.bowatch.split(",").map(Number);watchHere({lat:la,lng:ln})}
  if(a&&a.dataset.boadd!==undefined)$("addB").onclick();
  if(a&&a.dataset.bonear){const t=spots.find(x=>x.id===a.dataset.bonear);if(t){revealMk(t,m=>{map.flyTo(m.getLatLng(),15,{duration:.8});map.once("moveend",()=>m.openPopup())})}}
  $("boSay").hidden=true};
// ---- 新着のお知らせ（選んだ都道府県に新しいお店ができたら、BOくんが知らせる）
let watch=new Set(lsGet("jpyc-watch",[])),watchSeen=lsGet("jpyc-watch-seen",0),watchT=0;
const REG=[["北海道・東北",1,7],["関東",8,14],["中部",15,23],["近畿",24,30],["中国",31,35],["四国",36,39],["九州・沖縄",40,47]];
function saveWatch(){if(watch.size&&!watchSeen){watchSeen=Date.now();lsSet("jpyc-watch-seen",watchSeen)}lsSet("jpyc-watch",[...watch]);wtUI()}
function wtUI(){$("wtB").classList.toggle("on",watch.size>0);$("wtB").innerHTML=ICON.bell+`<span>${watch.size?`お店が増えたらお知らせ（${watch.size}）`:"お店が増えたらお知らせ"}</span>`;
  if($("wtL").firstChild)for(const i of $("wtL").querySelectorAll("input"))i.checked=watch.has(+i.value);
  $("wtN").textContent=watch.size?`${watch.size}つの都道府県を見守り中です。`:"まだ選ばれていません。"}
function openWatch(){
  if(!$("wtL").firstChild)$("wtL").innerHTML=REG.map(([r,a,b])=>`<fieldset><legend>${r}</legend><div class="wg">${PREFS.slice(a-1,b).map((p,i)=>`<label><input type="checkbox" value="${a+i}">${p}</label>`).join("")}</div></fieldset>`).join("");
  wtUI();$("wtS").classList.add("open")}
$("wtB").onclick=openWatch;$("wtX").onclick=()=>$("wtS").classList.remove("open");
$("wtS").addEventListener("click",e=>{if(e.target.id==="wtS")$("wtS").classList.remove("open")});
$("wtL").addEventListener("change",e=>{const v=+e.target.value;if(e.target.checked)watch.add(v);else watch.delete(v);saveWatch()});
$("wtClr").onclick=()=>{watch.clear();saveWatch()};
async function watchHere(p){const r=await reverse(p);if(!r||!r.pref){say("都道府県がわかりませんでした");return}watch.add(r.pref);saveWatch();say(`${PREFS[r.pref-1]}に新しいお店ができたら、お知らせします`)}
$("wtHere").onclick=()=>{if(!navigator.geolocation){say("この端末では現在地を使えません");return}
  navigator.geolocation.getCurrentPosition(p=>watchHere({lat:p.coords.latitude,lng:p.coords.longitude}),()=>say("現在地を取得できませんでした"),{timeout:15000,maximumAge:300000})};
function checkWatch(){
  if(!watch.size||!spots.length)return;
  const at=s=>s.at?ms(s.at):0;
  const nw=spots.filter(s=>watch.has(+s.pref)&&at(s)>watchSeen&&s.by!==me).sort((a,b)=>at(b)-at(a));if(!nw.length)return;
  watchSeen=Math.max(...nw.map(at));lsSet("jpyc-watch-seen",watchSeen);
  boHtml(`<b class="beT">🆕 新しいお店が ${nw.length} 件！</b><span class="beS">見守り中の都道府県に登録されました。</span><span class="beB">${nw.slice(0,3).map(s=>`<button type="button" class="beX" data-bonear="${esc(s.id)}"><span translate="no">${esc(s.name)}</span></button>`).join("")}</span>`,20000);
  if(document.hidden&&notifyOn()){try{new Notification("新しいお店が登録されました",{body:nw.slice(0,3).map(s=>s.name).join("、"),icon:"icons/icon-192.png",tag:"jpyc-newspot"})}catch{}}
}
// スマホ・Apple Watchへの通知（取りやめ）：以前オンにした端末は、通知の登録を外しておく
setTimeout(async()=>{try{localStorage.removeItem("jpyc-push");localStorage.removeItem("jpyc-push-at");localStorage.removeItem("jpyc-push-v");if("serviceWorker" in navigator&&"PushManager" in window){const r=await navigator.serviceWorker.getRegistration();const sub=r&&await r.pushManager.getSubscription();if(sub)await sub.unsubscribe()}}catch{}},5000);
const watchSoon=()=>{clearTimeout(watchT);watchT=setTimeout(checkWatch,1500)};
setTimeout(wtUI,0);
// ---- お店がない地域では、BOくんが「おすすめ」「登録」「いちばん近いお店」を案内する
function boHtml(h,ms=15000){const b=$("boSay");b.innerHTML=h;b.hidden=false;b.classList.remove("in");void b.offsetWidth;b.classList.add("in");clearTimeout(boTipT);boTipT=setTimeout(()=>{b.hidden=true},ms)}
function nearestSpot(p){let best=null,bd=1/0;for(const s of filtered()){if(stOn(s))continue;const d=distM(p,s);if(d<bd){bd=d;best=s}}return best&&{s:best,d:bd}}
const kmTxt=d=>d<1000?Math.round(d/10)*10+"m":(d<10000?(d/1000).toFixed(1):Math.round(d/1000))+"km";
function emptyAreaHelp(p,lead){
  const n=nearestSpot(p);
  boHtml(`<b class="beT">${lead}</b><span class="beS">よく行くお店に、JPYCを教えてあげよう！</span><span class="beB"><button type="button" class="beX" data-invite>JPYCをおすすめ</button><button type="button" class="beX" data-boadd>お店を登録</button><button type="button" class="beX" data-bowatch="${p.lat},${p.lng}">できたら知らせて</button>${n?`<button type="button" class="beX" data-bonear="${esc(n.s.id)}">いちばん近いお店へ（${kmTxt(n.d)}）</button>`:""}</span>`)}
let beKey="",beAt=0,beT=0;
map.on("moveend",()=>{clearTimeout(beT);beT=setTimeout(()=>{
  if(!spots.length||map.getZoom()<12||tmp||$("map").classList.contains("popOpen")||document.querySelector(".sheet.open,.drawer.open")||nearFrom)return;
  const bd=map.getBounds().pad(.15);if(filtered().some(s=>bd.contains([s.lat,s.lng])))return;
  const c=map.getCenter(),k=Math.round(c.lat*20)+","+Math.round(c.lng*20);if(k===beKey||Date.now()-beAt<45000)return;
  beKey=k;beAt=Date.now();emptyAreaHelp(c,"この辺りには、まだお店がないみたい…")},900)});
map.on("click popupopen",()=>{$("boSay").hidden=true});
// はじめての人には一度だけあいさつ
if(!lsGet("jpyc-bo-hi"))setTimeout(()=>{if(!document.querySelector(".sheet.open")){boSay(0);lsSet("jpyc-bo-hi",1)}},2500);
// 地図の枠そのものが横や縦にずれないようにする（ボタンを押したときにずれて別の場所が見える不具合の対策）
// 案内バーや文字サイズで地図の幅・高さが変わったあと、Leaflet が古いサイズのまま拡大すると、
// 拡大の中心が画面の中心から外れ、ホイールのたびに緯度経度が海のほうへ流れていく。
function syncMapSize(){const mc=map.getContainer(),s=map.getSize();if(mc.clientWidth&&mc.clientHeight&&(s.x!==mc.clientWidth||s.y!==mc.clientHeight))map.invalidateSize({animate:false})}
{const mc=map.getContainer();mc.addEventListener("scroll",()=>{if(mc.scrollLeft||mc.scrollTop){mc.scrollLeft=0;mc.scrollTop=0}},{passive:true});
 ["wheel","mousedown","touchstart","dblclick"].forEach(ev=>mc.addEventListener(ev,syncMapSize,{capture:true,passive:true}));
 mc.addEventListener("keydown",syncMapSize,true);
 if(window.ResizeObserver){let lw=0,lh=0,rz;new ResizeObserver(()=>{const w=mc.clientWidth,h=mc.clientHeight;if(!w||!h||(w===lw&&h===lh))return;lw=w;lh=h;clearTimeout(rz);rz=setTimeout(syncMapSize,50)}).observe(mc)}
 const fitChips=()=>{const c=$("mchips");if(!c)return;const lay=document.querySelector(".leaflet-top.leaflet-right");const rw=lay?lay.offsetWidth:70;const z=parseFloat(getComputedStyle(c).zoom)||1;c.style.width=Math.max(150,(mc.clientWidth-62-rw-14)/z)+"px"};fitChips();map.on("resize",fitChips);setTimeout(fitChips,500);setTimeout(fitChips,2000);new MutationObserver(fitChips).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});}
map.on("popupopen",()=>$("map").classList.add("popOpen"));map.on("popupclose",()=>$("map").classList.remove("popOpen"));
// 看板を開いている間は、地図を動かしたり拡大したりしない（看板の位置と大きさを固定）。閉じたら元に戻す
const MAPMOVE=["dragging","touchZoom","scrollWheelZoom","doubleClickZoom","boxZoom","keyboard"];
map.on("popupopen",()=>MAPMOVE.forEach(h=>map[h]?.disable()));
map.on("popupclose",()=>MAPMOVE.forEach(h=>map[h]?.enable()));
L.control.layers(BASES,null,{position:"topright",collapsed:matchMedia("(max-width:600px)").matches}).addTo(map);
// ---- 右上の時計と訪問カウンター（暫定。同じ端末は1日1回だけ数える）
{const ClockC=L.Control.extend({options:{position:"topright"},onAdd(){const d=L.DomUtil.create("div","clockC");d.innerHTML='<b id="ckT"></b><span id="ckV"></span>';L.DomEvent.disableClickPropagation(d);return d}});new ClockC().addTo(map);
  const tick=()=>{const n=new Date(),p=x=>String(x).padStart(2,"0");const el=document.getElementById("ckT");if(el)el.textContent=`🕒 ${n.getMonth()+1}/${n.getDate()}(${"日月火水木金土"[n.getDay()]}) ${p(n.getHours())}:${p(n.getMinutes())}`};
  tick();setInterval(tick,15000);
  const U=window.X_LOGIN_URL;
  if(U&&!new URLSearchParams(location.search).has("demo"))(async()=>{
    const day=new Date(Date.now()+9*3600e3).toISOString().slice(0,10);
    try{if(lsGet("jpyc-hit")!==day){const r=await fetch(U+"/hit",{method:"POST"});if(r.ok)lsSet("jpyc-hit",day)}}catch{}
    const load=async()=>{try{const j=await fetch(U+"/count").then(r=>r.json());const el=document.getElementById("ckV");if(el&&j)el.textContent=`👀 今日 ${j.today}・昨日 ${j.yesterday}・合計 ${j.total}`}catch{}};
    load();setInterval(()=>{if(!document.hidden)load()},5*60000)})()}
map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
map.on("baselayerchange",e=>{try{localStorage.setItem("jpyc-base",e.name)}catch{}});
const clusters=L.markerClusterGroup({showCoverageOnHover:false,maxClusterRadius:z=>z>=FAR_Z?85:40,iconCreateFunction:c=>L.divIcon({html:`<div class="clu"><span>${c.getChildCount()}<small>ツカエル</small></span></div>`,className:"",iconSize:[46,46]})});
map.addLayer(clusters);
// 地図を広く見ているあいだは、看板を小さな丸にして重なりを減らす（近づくと看板に戻る）
function farMode(){const z=map.getZoom();$("map").classList.toggle("far",z<FAR_Z);$("map").classList.toggle("vfar",z<11)}
map.on("zoomend",farMode);farMode();
const pinIcon=(t,s)=>{
  let cls="pin",k="ここ！",sub="JPYC ツカエル！";
  if(t)cls+=" tmp";
  else if(s&&stOn(s)){cls+=" off";k=s.st==="移転"?"移転":"休業中";sub=s.st==="移転"?"移転しました":(s.stUntil?"〜"+md(s.stUntil)+" お休み":"しばらくお休み");}
  else if(s&&s.mobile){cls+=isLive(s)?" mob":" off";k=isLive(s)?"営業中！":"移動販売";sub=isLive(s)?hm(s.liveUntil)+"まで":schedNow(s).length?"今日は出店日":"お休み";}
  const pb=!t&&s&&promoOn(s)?'<i class="pb">特典</i>':(!t&&s&&favs.has(s.id)?'<i class="pb" style="background:#f5b700;color:#000">★</i>':"");
  const ci=!t&&s?`<i class="ci" style="background:${catSt(normCat(s.cat))[0]}" aria-hidden="true">${catSt(normCat(s.cat))[1]}</i>`:"";
  return L.divIcon({className:"",html:`<div class="${cls}"${!t&&s?` style="--cc:${catSt(normCat(s.cat))[0]}"`:""}>${ci}${pb}<span class="k">${k}</span><span class="t">${sub}</span></div>`,iconSize:[86,40],iconAnchor:[43,60],popupAnchor:[0,-58]});
};
const isLive=s=>!!(s&&s.mobile&&typeof s.liveUntil==="number"&&s.liveUntil>Date.now());
const hm=t=>new Date(t).toLocaleTimeString("ja-JP",{hour:"2-digit",minute:"2-digit"});
const pinKey=s=>(stOn(s)?"Z"+s.st+(s.stUntil||0):"")+(normCat(s.cat))+(s.mobile?(isLive(s)?"L"+s.liveUntil:"O"):"F")+(promoOn(s)?"P":"")+(favs.has(s.id)?"S":"");

// ---- 住所検索（国土地理院 住所検索API / 逆ジオコーダ）
async function fetchJson(url,ms=2000){const ac=new AbortController(),t=setTimeout(()=>ac.abort(),ms);
  try{const r=await fetch(url,{signal:ac.signal});if(!r.ok)return null;return await r.json()}catch{return null}finally{clearTimeout(t)}}
// 国土地理院の住所検索は「渋谷」でも先頭が別の県の字（猪苗代町渋谷など）になる。
// 区・市の名前と、東京・大阪など人が多い都道府県を先にし、番地のある検索はそのまま使う。
function gsiScore(q,title){const t=norm(title);if(!t.includes(q))return -1;let s=0;
  if(t===q)s+=100;
  if(t.endsWith(q))s+=40;
  if(t.endsWith(q+"区")||t.endsWith(q+"市")||t.endsWith(q+"郡"))s+=130;
  if(t.includes(q+"区")||t.includes(q+"市"))s+=20;
  if(/^(東京都|大阪府|京都府|北海道|神奈川県|愛知県|福岡県|埼玉県|千葉県|兵庫県)/.test(t))s+=25;
  const head=t.slice(0,Math.max(0,t.length-q.length));
  if(/[町村]/.test(head)&&!/[区市]$/.test(t)&&!t.endsWith(q+"区")&&!t.endsWith(q+"市"))s-=40;
  if(/[川岳峠橋崎]/.test(t.slice(-1))&&t!==q&&!/[区市町村]$/.test(t))s-=25;
  s-=Math.min(t.length,48)/40;
  return s}
async function geocode(q){
  const raw=String(q||"").normalize("NFKC").trim();q=norm(q);if(!q)return null;
  const gsi=f=>({lat:f.geometry.coordinates[1],lng:f.geometry.coordinates[0],label:f.properties.title});
  const addressy=/\d|[一二三四五六七八九十]丁目|番地|番|号/.test(raw);
  let best=null,bestS=-1;
  const j=await fetchJson("https://msearch.gsi.go.jp/address-search/AddressSearch?q="+encodeURIComponent(q),2200);
  if(Array.isArray(j)&&j.length){
    if(addressy){const hit=j.find(f=>norm(f.properties.title).includes(q))||j[0];return gsi(hit)}
    for(const f of j){const s=gsiScore(q,f.properties.title);if(s>bestS){bestS=s;best=f}}
    if(best&&bestS>=35)return gsi(best)}
  const nom=await fetchJson("https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=jp&accept-language="+(window.I18N&&I18N.lang!=="ja"?I18N.lang:"ja")+"&q="+encodeURIComponent(raw),1800);
  if(Array.isArray(nom)&&nom.length){const base=q.replace(/駅$/,""),N=x=>norm(x.name||""),D=x=>norm(x.display_name||"");
    const f=nom.find(x=>N(x)===q)||nom.find(x=>N(x).startsWith(base)||D(x).includes(base))||nom[0];
    return{lat:+f.lat,lng:+f.lon,label:String(f.display_name||"").split(",").slice(0,3).join(",")}}
  return best&&bestS>0?gsi(best):null;
}
async function reverse(ll){
  try{await loadCity();const r=await fetch(`https://mreversegeocoder.gsi.go.jp/reverse-geocoder/LonLatToAddress?lat=${ll.lat}&lon=${ll.lng}`);const j=await r.json();
    const c=parseInt(j?.results?.muniCd,10);if(!c)return null;const p=Math.floor(c/1000);
    return{pref:p,text:(PREFS[p-1]||"")+(CITY[c]||"")+(j.results.lv01Nm&&j.results.lv01Nm!=="－"?j.results.lv01Nm:"")}}catch{return null}
}
// 端末の時計がずれていても保存できるように、サーバーの時刻との差を測っておく
let clockOff=0;const srvNow=()=>Date.now()+clockOff;
(async()=>{try{const t0=Date.now();const r=await fetch(location.origin+"/robots.txt?t="+t0,{method:"HEAD",cache:"no-store"});const d=Date.parse(r.headers.get("date")||"");if(d){const t1=Date.now();clockOff=Math.round(d+500-(t0+t1)/2);if(Math.abs(clockOff)<5000)clockOff=0}}catch{}})();
const prefOf=t=>{const s=norm(t);const i=PREFS.findIndex(p=>s.startsWith(p));return i+1};
// 住所に出てくる都道府県（「東京」「埼玉」のように県を付けない書き方も数える）
const prefsIn=t=>{const parts=String(t||"").normalize("NFKC").split(/[・、,，／/]+/).filter(Boolean);const out=[];for(const x of parts){const i=PREFS.findIndex(p=>x.startsWith(p==="北海道"?p:p.replace(/[都府県]$/,"")));if(i>=0&&!out.includes(i+1))out.push(i+1)}return out};
const MULTI_PREF="住所は1か所にしてください。キッチンカー・移動販売なら、下の「移動販売」にチェックすると、エリア（例：東京・埼玉）のままや空欄でも登録できます";
const MOB_ADDR="移動販売（出店場所は日によって変わります）";

// 決まった場所がない移動販売（住所が「移動販売（…）」やエリアだけ）は、ふだんの看板を地図に出さない。
// 出店の日は出店場所の「🚚 移動販売」、「今ここで営業中」のときは今の場所に出る
const roaming=s=>!!(s&&s.mobile&&!isLive(s)&&(s.addr===MOB_ADDR||prefsIn(s.addr||"").length>1));
// 看板を開く。隠れている移動販売の看板は、次の出店場所（なければ登録した位置）に一時的に出して開き、閉じたら片づける
// 次の出店（今日の分は、もう終わっていたら飛ばす）
function schedNext(s,needLL){const now=Date.now();return schedOf(s).find(x=>{if(needLL&&!x.lat)return false;const w=schedWin(x);return !w||w.to>now})}
function revealMk(s,fn){const m=markers.get(s.id);if(!m)return;
  if(clusters.hasLayer(m)){clusters.zoomToShowLayer(m,()=>fn(m));return}
  const nx=schedNext(s,true);m.setLatLng(nx?[nx.lat,nx.lng]:[s.lat,s.lng]);
  if(!map.hasLayer(m)){m.addTo(map);m.once("popupclose",()=>{if(!clusters.hasLayer(m))map.removeLayer(m)})}
  fn(m)}
function focusSpot(s){
  if(netMode)setNetMode(false);
  if(!roaming(s)&&(!markers.get(s.id)||!clusters.hasLayer(markers.get(s.id)))){LIST_FILTER_IDS.forEach(i=>$(i).value="");render()}
  revealMk(s,mk=>{map.setView(mk.getLatLng(),17);mk.openPopup()});
}
// 上の検索：店名だけでなく住所・地名でも一覧を絞る。地名のときは、その場所の地図の中のお店も出す。
let findState=null;
const shopBlob=s=>norm([s.name,s.addr,s.plan,s.tags,s.note,s.cat,normCat(s.cat),s.how,s.hoursNote,(s.payNet||[]).join(" "),(s.wallets||[]).join(" ")].filter(Boolean).join(" "));
let freshMode="";
function listed(){let f=filtered();if(findState){const q=norm(findState.q),b=findState.bounds;f=f.filter(s=>(q&&shopBlob(s).includes(q))||(b&&b.contains([s.lat,s.lng])))}
  if(freshMode==="new")f=f.filter(isNew);else if(freshMode==="used")f=f.filter(s=>okTime(s)>0);return f}
function findStatus(){const el=$("findSt");if(!el)return;if(!findState){el.hidden=true;el.innerHTML="";return}
  const n=listed().length;el.hidden=false;
  el.innerHTML=findState.pending?`<span>「${esc(findState.q)}」を検索中…</span><button type="button" id="findClr">検索を解除</button>`
    :`<span>「${esc(findState.q)}」で ${n} 件を表示中</span><button type="button" id="findClr">検索を解除</button>`}
function clearFind(){findState=null;if($("q"))$("q").value="";render();say("すべてのお店を表示しています",2000)}
function openList(){if(matchMedia("(max-width:600px)").matches&&!document.querySelector(".side").classList.contains("open"))$("sideT").click()}
$("findF").addEventListener("submit",async e=>{e.preventDefault();
  const q=$("q").value.trim(),k=norm(q);
  if(netMode){
    $("nq").value=q;netShow=NET_PAGE;renderNet();openList();
    const n=onlineList.filter(o=>!k||norm((o.name||"")+(o.note||"")+(o.genre||"")+hostOf(o.url)).includes(k)).length;
    say(k?(n?`オンライン ${n} 件`:"オンラインでは見つかりませんでした"):"オンラインのお店を表示しています",3000);return}

  if(!k){clearFind();return}
  const nameHit=k.length>=1?spots.filter(s=>norm(s.name).includes(k)):[];
  const hit=k.length>=1?spots.filter(s=>shopBlob(s).includes(k)):[];
  if(!hit.length&&k.length>=2){const nh=onlineList.filter(o=>norm((o.name||"")+(typeof hostOf==="function"?hostOf(o.url):"")).includes(k));
    if(nh.length){openList();setNetMode(true);$("nq").value=q;renderNet();say(`オンラインに ${nh.length} 件あります`);return}}
  findState={q,pending:!hit.length};render();openList();
  const afterMove=()=>{if(!findState||norm(findState.q)!==k)return;findState.pending=false;try{findState.bounds=map.getBounds()}catch{}render();
    const n=listed().length;say(n?`「${q}」で ${n} 件を表示中`:`「${q}」の近くには、まだお店がありません`,4000)};
  const arm=()=>{let ran=false;const fin=()=>{if(ran)return;ran=true;afterMove()};map.once("moveend",fin);setTimeout(fin,900)};
  if(nameHit.length===1){focusSpot(nameHit[0]);say(`「${q}」で ${listed().length} 件を表示中`);return}
  if(hit.length){try{map.fitBounds(L.latLngBounds(hit.map(s=>[s.lat,s.lng])).pad(.35),{maxZoom:15})}catch{}
    arm();return}
  say("探しています…",1600);
  const g=await geocode(q);
  if(!findState||norm(findState.q)!==k)return;
  if(!g){findState.pending=false;render();say("見つかりませんでした。別の書き方で試してください");return}
  findState.label=g.label;map.flyTo([g.lat,g.lng],15,{duration:.55});arm()});
document.addEventListener("click",e=>{if(e.target.closest("#findClr"))clearFind()});

// ---- 表示
let nearFrom=null,meMarker=null;
const distM=(a,b)=>{const R=6371000,t=Math.PI/180,dLa=(b.lat-a.lat)*t,dLo=(b.lng-a.lng)*t,x=Math.sin(dLa/2)**2+Math.cos(a.lat*t)*Math.cos(b.lat*t)*Math.sin(dLo/2)**2;return 2*R*Math.asin(Math.sqrt(x))};
const fmtD=m=>m<1000?Math.round(m/10)*10+"m":(m/1000).toFixed(m<10000?1:0)+"km";
const modeMatch=(s,mo)=>(mo==="fixed"&&!s.mobile)||(mo==="mobile"&&s.mobile)||(mo==="live"&&isLive(s))||(mo==="open"&&(isLive(s)||openState(s).k==="op"))||(mo==="fav"&&favs.has(s.id))||(mo==="new"&&isNew(s))||(mo==="promo"&&promoOn(s))||(mo==="sched"&&schedOf(s).length>0);
const filtered=()=>{const q=norm($("fq").value),p=$("fp").value,c=$("fc").value,mo=$("fm").value,ch=$("fn").value,how=$("fh")?$("fh").value:"";return filterShops(spots,{q,p,c,mo,ch,how,catOf:s=>normCat(s.cat),blobOf:shopBlob},modeMatch)};
const WALLETS=["HashPort Wallet","MynaWallet","MetaMask","その他のウォレット"];
const walBadges=s=>(s.wallets||[]).filter(w=>WALLETS.includes(w)).map(w=>`<span class="wal" translate="no">👛 ${esc(w)}</span>`).join("");
// 自分のウォレットで払えるチェーンで絞り込み（選んだチェーンは覚えておく）
$("fn").innerHTML='<option value="">全チェーン</option>'+NETS.map(n=>`<option value="${n}">${n}で払える</option>`).join("");
if($("fh"))$("fh").innerHTML='<option value="">すべての払い方</option>'+HOWS.map(h=>`<option value="${esc(h)}">${esc(h)}</option>`).join("");
try{const v=localStorage.getItem("jpyc-chain");if(v&&NETS.includes(v))$("fn").value=v}catch{}
$("fn").addEventListener("change",()=>{try{localStorage.setItem("jpyc-chain",$("fn").value)}catch{};const v=$("fn").value;if(v){const n=filtered().length;say(n?`${v}で払えるお店：${n}か所（受け取りチェーンが登録されているお店だけ）`:`${v}で払えると登録されたお店は、まだありません`,4000)}});
function chainUI(){mapChainHowUI();const v=$("fn").value,row=$("chRow");if(!row)return;row.querySelectorAll("[data-ch]").forEach(b=>{const on=b.dataset.ch===v;b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on));const n=b.querySelector("i");if(n)n.textContent=spots.length?" "+spots.filter(s=>(s.payNet||[]).includes(b.dataset.ch)).length:""})}
$("chRow").addEventListener("click",e=>{const b=e.target.closest("[data-ch]");if(!b)return;$("fn").value=$("fn").value===b.dataset.ch?"":b.dataset.ch;$("fn").dispatchEvent(new Event("change",{bubbles:true}));$("fn").dispatchEvent(new Event("input",{bubbles:true}))});
// 地図の「絞る」メニューのチェーン・払い方ボタンを、一覧の #fn・#fh に合わせる
function mapChainHowUI(){const m=$("mcM");if(!m)return;const v=$("fn").value,h=$("fh")?$("fh").value:"";
  for(const b of m.querySelectorAll("[data-mcn]")){const on=b.dataset.mcn===v;b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on))}
  for(const b of m.querySelectorAll("[data-mch]")){const on=b.dataset.mch===h;b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on))}
  mapMenuCounts()}
chainUI();
const payAddr=s=>typeof s.pay==="string"&&/^0x[0-9a-f]{40}$/.test(s.pay)&&s.wa===s.pay?s.pay:"";
// 開いている場所（GitHub Pages でも Cloudflare Pages でも動くように）
const SITE_URL=new URL("./",location.origin+location.pathname).href;
// 経路：Googleマップ（アプリがあればアプリで開く）。移動手段は地図アプリ側で選べます
const goUrl=s=>"https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent(s.lat+","+s.lng)+(nearFrom?"&origin="+encodeURIComponent(nearFrom.lat+","+nearFrom.lng):"");
const spotUrl=s=>SITE_URL+"s/"+encodeURIComponent(s.id);// シェア用ページ（お店の名前入りカードが出る）→ 開くと #spot-ID へ
const shareUrl=s=>"https://x.com/intent/post?text="+encodeURIComponent(`ここ！JPYCツカエル！\n${s.name}（${(PREFS[s.pref-1]||"")}）\n#JPYC #JPYCツカエルMAP`)+"&url="+encodeURIComponent(spotUrl(s));
const shareLang=()=>(window.I18N&&I18N.lang)||"ja";
const tsukaetaShareUrl=s=>xPostUrl(tsukaetaShareText({name:s.name,count:stampSpots(s).length,lang:shareLang()}),spotUrl(s));
// ---- 移動販売の出店予定（日付・時間・場所。場所がわかれば地図にも出す）
const schedMax=()=>{const d=new Date();d.setMonth(d.getMonth()+3);return ymd(d.getTime())};// 出店予定は3か月先まで
const schedOf=s=>(s&&s.mobile&&Array.isArray(s.sched)?s.sched:[]).filter(x=>x&&typeof x.d==="string"&&x.d>=ymd(new Date())).sort((a,b)=>(a.d+(a.s||"")).localeCompare(b.d+(b.s||"")));
const schedDay=x=>{const [y,m,d]=x.d.split("-").map(Number);const L=(window.I18N&&I18N.lang)||"ja";return new Date(y,m-1,d).toLocaleDateString(L==="en"?"en-US":L==="ko"?"ko-KR":"ja-JP",{month:"numeric",day:"numeric",weekday:"short"})};
const schedTime=x=>x.nt?"時間はお店のアプリで":x.s||x.e?`${x.s||""}〜${x.e||""}`:"";
const isToday=x=>x.d===ymd(new Date());
function schedHtml(s){const L=schedOf(s);if(!L.length)return"";
  // 先の4件を出し、残りは「ほかN件を見る」を押すと開く（だれでも全部見られる）
  const one=x=>`<button type="button" class="schI${isToday(x)?" td":""}" data-sch="${esc(s.id)}" data-si="${s.sched.indexOf(x)}"${x.lat?"":" disabled"}><span class="schD">${isToday(x)?"<span>今日</span> ":""}<span translate="no">${esc(schedDay(x))} ${esc(schedTime(x))}</span></span><span class="schP" translate="no">${esc(x.p)}${x.a?`<small>${esc(x.a)}</small>`:""}</span></button>`;
  const ap=s.feed&&SCHED_APPS[s.id];
  return `<div class="sch"><b>📅 出店予定</b>${ap?`<div class="schApp">${ap.web?`<a href="${esc(ap.web)}" target="_blank" rel="noopener">📲 お店のアプリで時間・最新を見る</a>`:""}${ap.ios?`<a href="${esc(ap.ios)}" target="_blank" rel="noopener">📲 お店のアプリ（App Store）</a>`:""}</div>`:""}${L.slice(0,4).map(one).join("")}${L.length>4?`<details class="schMore"><summary>ほか${L.length-4}件を見る</summary>${L.slice(4).map(one).join("")}</details>`:""}</div>`}
// 店主の確認：✓ 店主確認済み（オーナー申請を運営が承認）／☑ お店に掲載確認済み（登録した人がお店に確かめた）
const vBadge=x=>x&&x.ov?'<span class="vb ov">✓ 店主確認済み</span>':x&&x.oc?'<span class="vb oc">☑ お店に掲載確認済み</span>':"";
// お店の公式Instagram：ユーザー名だけを保存。入力は @名前 でもURLでもOK
const normIg=v=>{v=String(v||"").trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i,"").replace(/^@/,"").replace(/[/?#].*$/,"");return v};
const IG_RE=/^[A-Za-z0-9._]{1,30}$/;
const normXa=v=>String(v||"").trim().replace(/^https?:\/\/(www\.|mobile\.)?(x|twitter)\.com\//i,"").replace(/^@/,"").replace(/[/?#].*$/,"");
const XA_RE=/^[A-Za-z0-9_]{1,15}$/;
const xaLink=x=>x&&x.xa&&XA_RE.test(x.xa)?`<a class="xaL" href="https://x.com/${encodeURIComponent(x.xa)}" target="_blank" rel="noopener nofollow ugc" translate="no">𝕏 @${esc(x.xa)}</a>`:"";
const snsHtml=x=>{const h=xaLink(x)+igLink(x);return h};
const igLink=x=>x&&x.ig&&IG_RE.test(x.ig)?`<a class="igL" href="https://www.instagram.com/${encodeURIComponent(x.ig)}/" target="_blank" rel="noopener nofollow ugc" translate="no">📷 @${esc(x.ig)}</a>`:"";
// 店主向けと情報の修正は、ツカエタ・経路の下に静かに出す。確認済みの店は名前の横のバッジのまま
function trustHtml(s){
  const mine=me&&s.by===me,can=fb||DEMO;
  const own=!s.ov&&can?(mine?`<button type="button" class="trustB" data-clinv="${esc(s.id)}">🏪 このお店の方へ（管理する）</button>`:`<button type="button" class="trustB" data-claim="${esc(s.id)}">🏪 このお店の方へ（管理する）</button>`):"";
  const fix=can&&!mine?`<button type="button" class="trustB" data-fix="${esc(s.id)}">✏️ 情報が古い？修正を教える</button>`:"";
  const pop=`<button type="button" class="trustB" data-pop="${esc(s.id)}">🖨️ 店頭POPを作る</button>`;
  return `<div class="trust">${own}${fix}${pop}</div>`;
}
// ---- 店主のおすすめ：お店がほかのJPYCのお店を紹介する（お店とお店の縁）。店主確認済みのお店だけ出す
const recKey=x=>typeof x==="string"&&/^[so]:[A-Za-z0-9_-]{1,40}$/.test(x);
function recItems(s){if(!s||!s.ov||!Array.isArray(s.rec))return[];const out=[];
  for(const k of s.rec.filter(recKey).slice(0,3)){const id=k.slice(2);
    if(k[0]==="s"){const x=spots.find(y=>y.id===id);if(x&&x.id!==s.id)out.push({k,kind:"s",x})}
    else{const x=(onlineList||[]).find(y=>y.id===id);if(x)out.push({k,kind:"o",x})}}
  return out}
function recHtml(s){const it=recItems(s);if(!it.length)return"";
  return `<div class="recB"><p class="recH">🤝 店主のおすすめ</p><div class="recL">${it.map(i=>`<button type="button" class="recC" data-rgo="${esc(i.k)}"><span aria-hidden="true">${i.kind==="s"?catSt(normCat(i.x.cat))[1]:"🛍️"}</span><b translate="no">${esc(i.x.name)}</b><small>${i.kind==="s"?esc((PREFS[i.x.pref-1]||"").replace(/[都府県]$/,"")):"ネット"}</small></button>`).join("")}</div></div>`}
function goRec(k){if(!recKey(k))return;const id=k.slice(2);
  if(k[0]==="s"){const x=spots.find(y=>y.id===id);if(x){map.closePopup();if(netMode)setNetMode(false);focusSpot(x)}}
  else{map.closePopup();setNetMode(true);netOpen.add(id);renderNet();setTimeout(()=>{const li=$("netList").querySelector(`[data-nx="${CSS.escape(id)}"]`);if(li)li.closest("li").scrollIntoView({behavior:"smooth",block:"center"})},120)}}
let rcSpot=null,rcSel=[];
function openRecEd(s){if(!s)return;rcSpot=s;rcSel=(Array.isArray(s.rec)?s.rec:[]).filter(recKey).slice(0,3);
  $("rcN").textContent=s.name;$("rcE").textContent="";$("rcQ").value="";rcDraw();$("rcS").classList.add("open")}
function rcName(k){const id=k.slice(2),x=k[0]==="s"?spots.find(y=>y.id===id):(onlineList||[]).find(y=>y.id===id);return x?x.name:"（見つかりません）"}
function rcDraw(){
  $("rcSel").innerHTML=rcSel.length?rcSel.map(k=>`<li><span translate="no">${k[0]==="s"?"📍":"🛍️"} ${esc(rcName(k))}</span><button type="button" data-rcx="${esc(k)}" aria-label="外す">✕</button></li>`).join(""):'<li class="note2">まだ選ばれていません。</li>';
  $("rcC").textContent=`${rcSel.length} / 3`;
  const q=norm($("rcQ").value||"").toLowerCase();
  const pool=[...spots.filter(x=>x.id!==rcSpot.id).map(x=>({k:"s:"+x.id,n:x.name,sub:PREFS[x.pref-1]||"",t:x.name+(x.addr||"")})),...(onlineList||[]).map(x=>({k:"o:"+x.id,n:x.name,sub:"ネット",t:x.name+(x.genre||"")}))]
    .filter(o=>!rcSel.includes(o.k)&&(!q||norm(o.t).toLowerCase().includes(q)));
  $("rcL").innerHTML=q?(pool.length?pool.slice(0,30).map(o=>`<li><button type="button" data-rca="${esc(o.k)}"${rcSel.length>=3?" disabled":""}><span translate="no">${o.k[0]==="s"?"📍":"🛍️"} ${esc(o.n)}</span><small>${esc(o.sub)}</small></button></li>`).join(""):'<li class="note2">見つかりませんでした。</li>'):'<li class="note2">店名や地名を入れると、候補が出ます。</li>'}
$("rcQ").addEventListener("input",rcDraw);
$("rcS").addEventListener("click",e=>{if(e.target.id==="rcS"){$("rcS").classList.remove("open");return}
  const a=e.target.closest("[data-rca]"),x=e.target.closest("[data-rcx]");
  if(a&&rcSel.length<3&&recKey(a.dataset.rca)){rcSel.push(a.dataset.rca);$("rcQ").value="";rcDraw()}
  if(x){rcSel=rcSel.filter(k=>k!==x.dataset.rcx);rcDraw()}});
$("rcX").onclick=()=>$("rcS").classList.remove("open");
$("rcGo").onclick=async()=>{if(!rcSpot)return;const b=$("rcGo");b.disabled=true;$("rcE").textContent="保存しています…";
  try{await store.update(rcSpot.id,{rec:rcSel.slice(0,3),ck:Math.round(srvNow())});$("rcS").classList.remove("open");say(rcSel.length?`おすすめのお店を保存しました（${rcSel.length}件）`:"おすすめのお店を外しました",3000)}
  catch(e){$("rcE").textContent="保存できませんでした。もう一度お試しください（"+(e.code||e.message||e)+"）"}
  finally{b.disabled=false}};
function popHtml(s){
  const ok=s.ok||[],ng=s.ng||[],mine=me&&s.by===me,u=typeof s.url==="string"&&/^https:\/\//.test(s.url)?s.url:"";
  const gm="https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(s.lat+","+s.lng);
  const d=s.at?new Date(s.at).toLocaleDateString("ja-JP"):"";
  const os=openState(s);
  const cv=categoryViews(s.cat);
  const howLabel=s.how==="その他"?"払い方：その他":s.how;
  // 初めての人にも分かるよう、まず要点（場所・払い方・ツカエタ・経路・店主向け・情報の修正）だけ。口コミなどは「くわしく」に入れる
  return `<div class="pop"><button class="favb${favs.has(s.id)?" on":""}" data-fav="${esc(s.id)}" aria-label="お気に入り" title="お気に入り">${favs.has(s.id)?"★":"☆"}</button><p class="k">${cv.label==="神社・お寺"?"ここ！JPYCで納められます":"ここ！JPYCツカエル！"}</p>${cv.pill}<h3 translate="no">${esc(s.name)}</h3>${vBadge(s)}<div class="a" translate="no">${esc(s.addr)}</div>
  ${trOn(s)?`<div class="trb${trEnd(s)?" end":""}"><b>${esc(trText(s))}</b><span>期間が終わると、このお店は地図に出なくなります</span></div>`:""}
  ${stOn(s)?`<div class="stb"><b>${esc(stText(s))}</b>${s.stNote?`<span translate="no">${esc(s.stNote)}</span>`:""}</div>`:""}
  ${promoOn(s)&&!stOn(s)?`<div class="promo"><span translate="no">${esc(s.promo)}</span><span>（${esc(md(s.promoUntil))}まで）</span></div>`:""}
  ${os.k?`<div class="hrs"><span class="st ${os.k}">${esc(os.label)}</span>${esc(hoursText(s))}</div>`:""}
  ${s.mobile?`<div><span class="live ${isLive(s)?"on":schedNow(s).length?"tdy":"offc"}">${isLive(s)?"移動販売・"+hm(s.liveUntil)+"まで ここで営業中":schedNow(s).length?"🚚 今日は出店日です（場所は下の予定）":"移動販売・いまは営業していません"}</span></div>${schedHtml(s)}`:""}
  <div class="meta">${howLabel?`<span class="howPill">${esc(howLabel)}</span>`:""}${(s.payNet||[]).length?`<span class="chn">⛓ ${s.payNet.map(esc).join("・")}</span>`:""}${walBadges(s)}</div>
  ${s.mobile&&me&&s.by===me?`<div class="livebox"><select data-lh="${esc(s.id)}" aria-label="営業する時間">${[1,2,3,4,5,6,8,10].map(h=>`<option value="${h}"${h===3?" selected":""}>${h}時間</option>`).join("")}</select><button class="payb" data-live="${esc(s.id)}">今ここで営業中</button>${isLive(s)?`<button data-end="${esc(s.id)}">営業終了</button>`:""}</div>`:""}
  ${usedHtml(s)}
  <div class="row vote"><button data-v="ok" data-id="${esc(s.id)}" class="${ok.includes(me)?"on":""}">ツカエタ ${ok.length}</button><button data-v="ng" data-id="${esc(s.id)}" class="${ng.includes(me)?"on":""}">ツカエナカッタ ${ng.length}</button></div>
  ${payAddr(s)?`<div class="row"><button class="payb" data-pay="${esc(s.id)}">JPYCで払う（QR）</button></div>`:""}
  <div class="row"><a class="go" href="${esc(goUrl(s))}" target="_blank" rel="noopener">ここへ行く（経路）</a></div>
  ${recHtml(s)}
  ${trustHtml(s)}
  ${s.ov&&(mine||admin)?`<div class="row"><button class="recEB" data-rce="${esc(s.id)}">🤝 おすすめのお店を選ぶ</button></div>`:""}
  ${!s.feed&&(mine||admin)&&s.mobile?`<div class="row"><button class="schEB" data-sche="${esc(s.id)}">📅 出店予定を編集</button></div>`:""}
  ${(mine||admin)?`<div class="row"><button data-e="${esc(s.id)}">編集</button><button data-d="${esc(s.id)}">削除</button></div>`:""}
  <details class="more"><summary>くわしく（口コミ・お店の情報）</summary>
  <div class="chk2 f-${freshLv(s)}">${checkText(s)}</div>
  ${(fb||DEMO)&&!rvOff?`<div class="rvl" data-rvl="${esc(s.id)}">${rvLine(s.id)}</div>`:""}
  ${s.ig||s.xa?`<div class="igR">${snsHtml(s)}</div>`:""}
  ${s.mobile?`<p class="mobH">🌅 出店の日は、朝6時から営業時間つきで地図に「🚚 移動販売」と出ます。</p>`:""}
  ${s.feed?`<p class="mobH">📲 出店予定は、お店のアプリから自動で反映しています。</p>`:""}
  ${s.hoursNote?`<div class="chk2" translate="no">${esc(s.hoursNote)}</div>`:""}
  ${cv.body}
  ${s.mobile&&s.plan?`<div class="plan"><span>いつもの出店</span>\n<span translate="no">${esc(s.plan)}</span></div>`:""}
  ${s.note?`<div class="note" translate="no">${esc(s.note)}</div>`:""}
  ${s.photo&&PHOTO_RE.test(s.photo)?`<div class="row"><button data-ph="${esc(s.id)}">写真を見る（${/instagram/.test(s.photo)?"Instagram":"X"}）</button></div>`:""}
  ${fb?`<div class="row"><button data-b="${esc(s.id)}">掲示板</button><button data-gm="${esc(s.id)}">👥 ここに集まる</button>${s.by&&s.by!==me&&owners.get(s.by)===s.id?`<button data-m="${esc(s.id)}">店主にメッセージ</button>`:""}</div>`:""}
  <div class="row"><a href="${esc(gm)}" target="_blank" rel="noopener">Googleマップ</a>${u?`<a href="${esc(u)}" target="_blank" rel="noopener">お店のサイト</a>`:""}</div>
  <div class="row"><a href="/s/${encodeURIComponent(s.id)}" target="_blank" rel="noopener">📄 紹介ページ</a></div>
  <div class="row"><a href="${esc(shareUrl(s))}" target="_blank" rel="noopener">Xでシェア</a><button data-cp="${esc(s.id)}">リンクをコピー</button>${fb&&s.by!==me?`<button data-rp="${esc(s.id)}">通報</button>`:""}</div>
  <small>${d?"登録 "+esc(d):""}${xLink(s)?" ・"+xLink(s):""}</small>
  </details></div>`;
}
// 出店予定：当日の朝6時（それより早い営業なら開始1時間前）から、営業終了の30分後まで、その場所に営業時間つきの「移動販売」の札を出す
const schedLayer=L.layerGroup().addTo(map);let schedMarks=[],schedKey="";
function schedWin(x){if(x&&x.nt&&typeof x.d==="string"){const[y,m,d]=x.d.split("-").map(Number);const a=new Date(y,m-1,d,6,0).getTime(),b=new Date(y,m-1,d,18,0).getTime();return{st:b,en:b,from:a,to:b}}
  if(!x||typeof x.d!=="string"||!/^\d\d:\d\d$/.test(x.s||"")||!/^\d\d:\d\d$/.test(x.e||""))return null;
  const [y,m,d]=x.d.split("-").map(Number),hm2=t=>t.split(":").map(Number);const [sh,sm]=hm2(x.s),[eh,em]=hm2(x.e);
  const st=new Date(y,m-1,d,sh,sm).getTime();let en=new Date(y,m-1,d,eh,em).getTime();if(en<=st)en+=86400000;
  const am6=new Date(y,m-1,d,6,0).getTime();return{st,en,from:Math.min(am6,st-3600000),to:en+1800000}}
function schedNow(s,now=Date.now()){if(!s||!s.mobile||stOn(s))return[];const out=[];
  (s.sched||[]).forEach((x,i)=>{const w=schedWin(x);if(w&&x.lat&&now>=w.from&&now<w.to)out.push({x,i,w,ph:x.nt||now<w.st-3600000?"today":now<w.st?"soon":now<w.en?"open":"end"})});return out}
// ---- 一覧を地方ごとにまとめる（件数が多く、絞り込み・近くのお店・検索をしていないとき）
const REGIONS=[["hk","北海道・東北",1,7],["kt","関東",8,14],["cb","中部",15,23],["kk","近畿",24,30],["cg","中国",31,35],["sk","四国",36,39],["ky","九州・沖縄",40,47]];
function rgOpen(){try{return new Set(JSON.parse(localStorage.getItem("jpyc-rg-open")||'["kt"]'))}catch{return new Set(["kt"])}}
function groupList(f){
  const busy=nearFrom||findState||freshMode||LIST_FILTER_IDS.some(id=>$(id)&&$(id).value);
  if(busy||f.length<=15)return;
  const ul=$("list"),byId=new Map([...ul.children].map(li=>[li.querySelector("[data-go]")?.dataset.go,li]));
  const op=rgOpen(),frag=document.createDocumentFragment();
  for(const[k,name,a,b]of REGIONS){const its=f.filter(s=>s.pref>=a&&s.pref<=b);if(!its.length)continue;
    const li=document.createElement("li");li.className="rgn";
    li.innerHTML=`<details data-rg="${k}"${op.has(k)?" open":""}><summary><b>${esc(name)}</b><small>${its.length}件</small></summary><ul class="rgL"></ul></details>`;
    const inner=li.querySelector(".rgL");its.forEach(s=>{const x=byId.get(s.id);if(x)inner.appendChild(x)});frag.appendChild(li)}
  const rest=f.filter(s=>!(s.pref>=1&&s.pref<=47)).map(s=>byId.get(s.id)).filter(Boolean);
  ul.innerHTML="";ul.appendChild(frag);rest.forEach(x=>ul.appendChild(x));
  ul.querySelectorAll("details[data-rg]").forEach(d=>d.addEventListener("toggle",()=>{const o=rgOpen();d.open?o.add(d.dataset.rg):o.delete(d.dataset.rg);try{localStorage.setItem("jpyc-rg-open",JSON.stringify([...o]))}catch{}}))}
function renderSched(list){
  const now=Date.now(),items=[];for(const s of list)for(const it of schedNow(s,now))items.push({s,...it});
  const key=items.map(i=>[i.s.id,i.i,i.ph,i.x.d,i.x.s,i.x.e,i.x.p,i.x.lat,i.x.lng,i.x.nt?1:0].join(",")).join("|")+"#"+list.length;if(key===schedKey&&schedMarks.length===items.length)return;schedKey=key;
  schedLayer.clearLayers();schedMarks=[];
  for(const {s,x,i,w,ph} of items){
    const lab=x.nt?"本日出店":ph==="today"||ph==="soon"?`${x.s}〜${x.e}`:ph==="open"?`${x.e}まで`:"本日終了";
    const m=L.marker([x.lat,x.lng],{icon:L.divIcon({className:"",html:`<div class="spin sp-${ph}"><b>🚚 移動販売</b><span>${esc(lab)}</span></div>`,iconSize:[120,54],iconAnchor:[60,66],popupAnchor:[0,-64]}),title:s.name,zIndexOffset:ph==="open"?600:300});
    m._sid=s.id;m._si=i;
    m.bindPopup(`<div class="pop"><p class="k">🚚 移動販売${ph==="open"?"・営業中":ph==="soon"?"・まもなく営業":ph==="today"?"・本日出店":"・本日の営業は終了"}</p>${categoryViews(s.cat).pill}<h3 translate="no">${esc(s.name)}</h3><div class="a"><span translate="no">${esc(schedDay(x))} ${esc(schedTime(x))}<br><b>${esc(x.p)}</b>${x.a?`<br><small>${esc(x.a)}</small>`:""}</span></div><div class="row"><a class="go" href="https://www.google.com/maps/dir/?api=1&destination=${x.lat},${x.lng}" target="_blank" rel="noopener">ここへ行く（経路）</a></div><div class="row"><button type="button" data-shop="${esc(s.id)}">お店の看板を見る</button></div></div>`,popupOpts());
    m.on("popupopen",e=>{e.popup.getElement().onclick=ev=>{if(ev.target.closest("[data-shop]")){map.closePopup();const t=spots.find(y=>y.id===s.id);if(t)focusSpot(t)}}});
    schedLayer.addLayer(m);schedMarks.push(m)}
}
// 時間が来たら札を出す・消す（1分ごとに確かめる）
setInterval(()=>{try{renderSched(filtered())}catch{}},60000);
// はじめて地図を開いたとき、お店がある場所に合わせる（リンクで開いたときや、もう地図を動かしたときはそのまま）
let initFit=false,userMoved=false;
["mousedown","touchstart","wheel"].forEach(ev=>$("map").addEventListener(ev,()=>{userMoved=true},{passive:true,once:true}));
function fitShopsOnce(){try{syncMapSize()}catch{}if(initFit||!spots.length)return;initFit=true;
  if(userMoved||/^#(spot|pref|net|claim|nclaim)-/.test(location.hash)||/[?&](s|near|q|area)=/.test(location.search))return;
  const pts=spots.filter(x=>x.lat&&x.lng&&!stOn(x)).map(x=>[x.lat,x.lng]);if(!pts.length)return;
  const mob=innerWidth<=600;
  try{map.fitBounds(L.latLngBounds(pts),{maxZoom:pts.length===1?14:12,paddingTopLeft:[mob?60:80,mob?130:90],paddingBottomRight:[mob?60:80,mob?120:60]})}catch{}}
let paintStampNav=()=>{};
function render(){
  if(!spotsLoaded){$("cnt").innerHTML=`<span class="cntWait">読み込み中…</span>`;if(!$("list").children.length)$("list").innerHTML=`<li class="empty"><strong>読み込み中…</strong></li>`;try{paintStampNav()}catch{}return}
  fitShopsOnce();try{ownerCheck()}catch{}
  shopGuide();watchSoon();todayAuto();
  const mfs=mapFilterState({fm:$("fm").value,fn:$("fn").value,fh:$("fh")?$("fh").value:""});
  for(const b of document.querySelectorAll("#mchips [data-m]")){const on=b.dataset.m===$("fm").value;b.classList.toggle("on",on&&!!b.dataset.m);b.setAttribute("aria-pressed",on);if(!b.dataset.m)b.hidden=!mfs.active}
  {const cur=MCHIPS.find(c=>c[0]===$("fm").value);if($("mcX"))$("mcX").hidden=!mfs.active;if($("mcT")){$("mcT").classList.toggle("on",mfs.active);$("mcT").firstElementChild.textContent=mfs.count===1&&cur?cur[1]:"🔍";
    // 1つだけなら選んだ名前、2つ以上なら「絞る（数）」を出す
    $("mcL").textContent=mfs.count>1?`絞る（${mfs.count}）`:cur?cur[2]:mfs.chain||mfs.how||"絞る"}
  try{mapChainHowUI()}catch{}}
  for(const b of $("cats").children){const on=b.dataset.cat===$("fc").value;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)}
  const seen=new Set(),fl=filtered(),fset=new Set(fl.map(x=>x.id));renderSched(fl);
  for(const s of spots){
    seen.add(s.id);let m=markers.get(s.id);
    if(!m){m=L.marker([s.lat,s.lng],{icon:pinIcon(0,s),title:s.name,zIndexOffset:isLive(s)?500:0});m._pk=pinKey(s);m.bindPopup("",popupOpts());markers.set(s.id,m);clusters.addLayer(m)}
    else{const p=m.getLatLng();if((p.lat!==s.lat||p.lng!==s.lng)&&!(map.hasLayer(m)&&!clusters.hasLayer(m)))m.setLatLng([s.lat,s.lng]);const k=pinKey(s);if(m._pk!==k){m._pk=k;m.setIcon(pinIcon(0,s));m.setZIndexOffset(isLive(s)?500:0)}}
    m.setPopupContent(popHtml(s));
    // 絞り込みに合わないお店は地図からも隠す
    const show=fset.has(s.id)&&!roaming(s);if(show&&map.hasLayer(m)&&!clusters.hasLayer(m))map.removeLayer(m);if(show&&!clusters.hasLayer(m)){m.setLatLng([s.lat,s.lng]);clusters.addLayer(m)}else if(!show&&clusters.hasLayer(m))clusters.removeLayer(m);
  }
  for(const [id,m] of markers)if(!seen.has(id)){clusters.removeLayer(m);markers.delete(id)}
  // ふだんの並び：「ツカエタ」があるお店が上（新しく使えた順）、その下は新しく登録された順
  const f=listed().sort(freshMode==="used"?(a,b)=>okTime(b)-okTime(a):freshMode==="new"?(a,b)=>(ms(b.at)||0)-(ms(a.at)||0):nearFrom?(a,b)=>distM(nearFrom,a)-distM(nearFrom,b):(a,b)=>(okTime(b)-okTime(a))||(((b.ok||[]).length>0)-((a.ok||[]).length>0))||(ms(b.at||0)-ms(a.at||0)));
  writeCount(spots.length,"か所");
  const np=new Set(spots.map(s=>s.pref).filter(Boolean)).size;
  sumText();
  $("list").innerHTML=f.length?f.map(s=>`<li><button data-go="${esc(s.id)}"><span class="tag">${esc((PREFS[s.pref-1]||"?").replace(/[都府県]$/,""))}</span><b><span class="ce" aria-hidden="true">${catSt(normCat(s.cat))[1]}</span><span translate="no">${esc(s.name)}</span></b><span class="a"><span class="catN">${esc(normCat(s.cat))}</span>　<span translate="no">${esc(s.addr)}</span></span>${listTags(s)}${stOn(s)?`<span class="mtag sttag">${esc(stText(s))}</span>`:""}${s.mobile?`<span class="mtag">${isLive(s)?"移動販売・"+hm(s.liveUntil)+"まで営業中":(t=>t.length?"🚚 今日は出店日（"+(t[0].x.nt?"時間はお店のアプリで":t[0].x.s+"〜"+t[0].x.e)+"）":(n=>n?"🚚 次の出店 "+schedDay(n):"移動販売")(schedNext(s)))(schedNow(s))}</span>`:""}${nearFrom?`<span class="dist">ここから ${fmtD(distM(nearFrom,s))}</span>`:""}${freshMode==="new"&&s.at?`<span class="dist">追加 ${esc(md(ms(s.at)))}</span>`:""}</button></li>`).join(""):
    `<li class="empty"><strong>${!spots.length?"まだ看板がありません":findState?.pending?"検索しています…":findState?"見つかりませんでした":freshMode==="new"?"この2週間に増えたお店はありません":freshMode==="used"?"まだ使えた報告があるお店はありません":($("fp").value&&!spots.some(s=>s.pref==$("fp").value))?"この都道府県には、まだお店がありません":"条件に合う場所はありません"}</strong>${!spots.length?"JPYCで払えるお店を知っていたら、最初の「ここ！」を立ててください。地図を拡大してタップしても始められます。":findState?(findState.pending?"場所を探しています。":"検索を解除すると、すべてのお店に戻ります。"):freshMode?"ほかの条件を外すと見つかることがあります。":($("fp").value&&!spots.some(s=>s.pref==$("fp").value)?'よく行くお店にJPYCを教えてあげませんか？<span class="emB"><button type="button" class="btn" data-invite>お店にJPYCをおすすめ</button></span>':"絞り込みを変えてみてください。")}</li>`;
  groupList(f);try{findStatus()}catch{}try{freshUI()}catch{}try{fillAreaNav()}catch{}
  if(netMode)try{renderNet()}catch{}
  try{paintStampNav()}catch{}
}
LIST_FILTER_IDS.forEach(id=>$(id).addEventListener("input",render));$("fn").addEventListener("change",render);$("fh").addEventListener("change",render);
let askId="",askT=0;
$("list").addEventListener("click",e=>{const b=e.target.closest("[data-go]");if(!b)return;const s=spots.find(x=>x.id===b.dataset.go);if(!s)return;
  askId=e.target.closest("[data-ask]")?s.id:"";clearTimeout(askT);if(askId)askT=setTimeout(()=>{askId=""},2500);
  revealMk(s,m=>{map.setView(m.getLatLng(),Math.max(map.getZoom(),16));m.openPopup()})});
map.on("popupopen",e=>{
  if(askId){const ok=e.popup.getElement().querySelector(`[data-v="ok"][data-id="${CSS.escape(askId)}"]`),row=ok&&ok.closest(".vote");
    if(row){row.classList.add("askHi");askId="";clearTimeout(askT);try{row.scrollIntoView({block:"nearest",behavior:"smooth"})}catch{}}}
  e.popup.getElement().onclick=ev=>{
  ev.stopPropagation();
  const v=ev.target.closest("[data-v]"),ed=ev.target.closest("[data-e]"),dl=ev.target.closest("[data-d]");
  const rvo=ev.target.closest("[data-rvo]");if(rvo){const s=spots.find(x=>x.id===rvo.dataset.rvo);if(s)openReviews(s)}
  if(v)vote(v.dataset.id,v.dataset.v);
  const fv=ev.target.closest("[data-fav]");if(fv){toggleFav(fv.dataset.fav);fv.classList.toggle("on",favs.has(fv.dataset.fav));fv.textContent=favs.has(fv.dataset.fav)?"★":"☆"}
  const phb=ev.target.closest("[data-ph]");if(phb){const s=spots.find(x=>x.id===phb.dataset.ph);if(s)openPhoto(s)}
  const shb=ev.target.closest("[data-sch]");if(shb&&!shb.disabled){const s=spots.find(x=>x.id===shb.dataset.sch),x=s&&s.sched&&s.sched[+shb.dataset.si];if(x&&x.lat){map.closePopup();map.flyTo([x.lat,x.lng],16,{duration:.8});map.once("moveend",()=>{const mk=schedMarks.find(m=>m._sid===s.id&&m._si===+shb.dataset.si);if(mk)mk.openPopup()})}}
  const lv=ev.target.closest("[data-live]"),en=ev.target.closest("[data-end]");
  if(lv){const sel=ev.currentTarget.querySelector(`[data-lh="${CSS.escape(lv.dataset.live)}"]`);goLive(lv.dataset.live,+(sel?.value||3))}
  if(en)endLive(en.dataset.end);
  const pb=ev.target.closest("[data-pay]");if(pb){const s=spots.find(x=>x.id===pb.dataset.pay);if(s)openPay(s)}
  const cp=ev.target.closest("[data-cp]"),rpb=ev.target.closest("[data-rp]"),fx=ev.target.closest("[data-fix]");
  if(cp){const s=spots.find(x=>x.id===cp.dataset.cp);if(s){navigator.clipboard.writeText(spotUrl(s)).then(()=>say("リンクをコピーしました")).catch(()=>say(spotUrl(s),8000))}}
  if(rpb){const s=spots.find(x=>x.id===rpb.dataset.rp);if(s)openReport(s)}
  if(fx){const s=spots.find(x=>x.id===fx.dataset.fix);if(s)openReport(s,"fix")}
  const rgo=ev.target.closest("[data-rgo]");if(rgo)goRec(rgo.dataset.rgo);
  const rce=ev.target.closest("[data-rce]");if(rce){map.closePopup();openRecEd(spots.find(s=>s.id===rce.dataset.rce))}
  const popb=ev.target.closest("[data-pop]");if(popb){const s=spots.find(x=>x.id===popb.dataset.pop);if(s)openPopSign(s)}
  const own=ev.target.closest("[data-claim]"),inv=ev.target.closest("[data-clinv]");
  if(own){const s=spots.find(x=>x.id===own.dataset.claim);if(s)openClaim(s)}
  if(inv){const s=spots.find(x=>x.id===inv.dataset.clinv);if(s)copyClaimInvite(s,false)}
  const bb=ev.target.closest("[data-b]"),mm=ev.target.closest("[data-m]");
  if(bb){const s=spots.find(x=>x.id===bb.dataset.b);if(s)openChat({type:"spot",id:s.id,title:s.name+" の掲示板"})}
  if(mm){const s=spots.find(x=>x.id===mm.dataset.m);if(s)openDM(s)}
  const gmb=ev.target.closest("[data-gm]");if(gmb){map.closePopup();openGroupForm(null,gmb.dataset.gm)}
  if(ed){map.closePopup();openForm(spots.find(s=>s.id===ed.dataset.e))}
  const se=ev.target.closest("[data-sche]");if(se){map.closePopup();openSchEd(spots.find(s=>s.id===se.dataset.sche))}
  if(dl){if(dl.dataset.sure){remove(dl.dataset.d);map.closePopup()}else{dl.dataset.sure="1";dl.textContent="本当に削除"}}
}});

// ---- 店頭POP（A5）。QRはこのサイト内の qr.js だけで作る
let popShop=null;
function popShopModel(s){
  return {id:s.id,name:s.name||"",cat:normCat(s.cat),area:PREFS[(+s.pref||0)-1]||"",chains:popChains(s.payNet),url:popPageUrl(s.id)};
}
async function openPopSign(s){
  if(!s||!popPageUrl(s.id)){say("このお店のPOPは作れません");return}
  popShop=s;
  const model=popShopModel(s);
  $("popNm").textContent=model.name;
  $("popMeta").textContent=[model.cat,model.area].filter(Boolean).join(" · ");
  $("popS").classList.add("open");
  try{map.closePopup()}catch{}
  try{await paintPop($("popCv"),model,(window.I18N&&I18N.lang)||"ja")}catch(err){console.error(err);say("POPを描けませんでした")}
}
function closePopSign(){$("popS").classList.remove("open")}
$("popX").onclick=closePopSign;
$("popS").addEventListener("click",e=>{if(e.target.id==="popS")closePopSign()});
$("popPng").onclick=()=>{
  const id=popShop&&popShop.id||"shop";
  $("popCv").toBlob(blob=>{
    if(!blob){say("画像を保存できませんでした");return}
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="jpyc-pop-"+id+".png";
    document.body.appendChild(a);a.click();
    setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);
    say("画像を保存しました");
  },"image/png");
};
$("popPr").onclick=()=>{
  const w=window.open("","jpyc-pop");
  if(!w){say("印刷画面を開けませんでした");return}
  w.document.write('<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><title>店頭POP</title><style>@page{size:A5 portrait;margin:8mm}html,body{margin:0;background:#fff}img{width:148mm;height:auto;display:block;margin:0 auto}</style></head><body><img id="p" alt=""></body></html>');
  w.document.close();
  const img=w.document.getElementById("p");
  img.onload=()=>{try{w.focus();w.print()}catch{}};
  img.src=$("popCv").toDataURL("image/png");
};
$("fPop").onclick=()=>{if(editing)openPopSign(editing)};
window.addEventListener("langchange",()=>{if(popShop&&$("popS").classList.contains("open"))openPopSign(popShop)});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("popS").classList.contains("open"))closePopSign()});

// ---- 登録フォーム
// pinSet：看板の位置を誰かが決めたか（地図をタップ・住所から探す・今いる場所・ドラッグ）。決まっていないまま地図の真ん中で登録されるのを防ぐ
let pinSet=false;
function setTmp(ll,set=true){if(tmp)tmp.setLatLng(ll);else{tmp=L.marker(ll,{icon:pinIcon(1),draggable:true,zIndexOffset:1000}).addTo(map);tmp.on("dragend",()=>{pinSet=true})}if(set)pinSet=true}
// 出店予定の入力欄（1件ぶん）
function addSchRow(x,box=$("schL"),after=null){
  if(box.children.length>=30){say("出店予定は30件までです",3000);return}
  const r=document.createElement("div");r.className="schR";
  r.innerHTML=`<input type="date" class="schd" aria-label="日付"><input type="time" class="schs tsI" aria-label="始まり"><span aria-hidden="true">〜</span><input type="time" class="sche tsI" aria-label="終わり"><button type="button" class="schX" aria-label="この予定を消す">×</button><button type="button" class="schC" title="同じ時間・場所で1週間後の予定を作る">⧉ 1週間後にコピー</button><input class="schp" maxlength="60" placeholder="出店場所の名前（例：イオンモール川口 駐車場）" aria-label="出店場所の名前"><input class="scha" maxlength="120" placeholder="住所（例：埼玉県川口市安行領根岸3180）" aria-label="出店場所の住所">`;
  r.querySelector(".schd").min=ymd(Date.now());r.querySelector(".schd").max=schedMax();
  if(x){r.querySelector(".schd").value=x.d||"";r.querySelector(".schs").value=x.s||"";r.querySelector(".sche").value=x.e||"";r.querySelector(".schp").value=x.p||"";r.querySelector(".scha").value=x.a||"";r.dataset.p=(x.p||"")+"|"+(x.a||"");if(x.lat){r.dataset.lat=x.lat;r.dataset.lng=x.lng}}
  r.querySelector(".schX").onclick=()=>r.remove();
  // 前の予定をコピー：同じ時間・場所で、日付だけ1週間後にした予定をすぐ下に作る
  r.querySelector(".schC").onclick=()=>{const v=q=>r.querySelector(q).value;let d=v(".schd");if(d){const t=new Date(d+"T00:00:00");t.setDate(t.getDate()+7);d=ymd(t.getTime())}
    addSchRow({d,s:v(".schs"),e:v(".sche"),p:v(".schp"),a:v(".scha"),lat:r.dataset.lat?+r.dataset.lat:0,lng:r.dataset.lng?+r.dataset.lng:0,_k:r.dataset.p},box,r)};
  r.querySelectorAll("input.tsI").forEach(i=>{tsWrap(i);tsSync(i)});
  if(after)after.after(r);else box.appendChild(r);if(!x)r.querySelector(".schd").focus()}
$("schAdd").onclick=()=>addSchRow(null);
// 出店予定の入力欄を読み取り、場所を地図で探して並べる。うまくいかないときは {err}
async function readSched(box){const out=[];
  for(const r of box.querySelectorAll(".schR")){
    const d=r.querySelector(".schd").value,pa=[...r.querySelector(".scha").value.trim()].slice(0,120).join(""),p=[...r.querySelector(".schp").value.trim()].slice(0,60).join("")||[...pa].slice(0,60).join(""),st=r.querySelector(".schs").value,en=r.querySelector(".sche").value;
    if(!d&&!p&&!st&&!en)continue;
    if(!d||!p||!/^\d\d:\d\d$/.test(st)||!/^\d\d:\d\d$/.test(en))return{err:"出店予定は、日付・営業時間（始まりと終わり）・場所（名前か住所）を入れてください"};
    if(en<=st)return{err:"出店予定の終わりの時間は、始まりより後にしてください"};
    if(d<ymd(Date.now()))continue;
    if(d>schedMax())return{err:"出店予定は3か月先までです"};
    const x={d,s:st,e:en,p};if(pa&&pa!==p)x.a=pa;
    if(r.dataset.p===p+"|"+(x.a||"")&&r.dataset.lat){x.lat=+r.dataset.lat;x.lng=+r.dataset.lng}
    else{try{const g=(pa&&await geocode(pa))||await geocode(p);if(g&&g.lat>=20&&g.lat<=46&&g.lng>=122&&g.lng<=154){x.lat=+(+g.lat).toFixed(6);x.lng=+(+g.lng).toFixed(6)}}catch{}}
    if(!x.lat)return{err:`出店予定の場所「${pa||p}」を地図で見つけられませんでした。住所を入れてみてください`};
    out.push(x)}
  return{sched:out.sort((a,b)=>(a.d+a.s).localeCompare(b.d+b.s)).slice(0,30)}}
async function openForm(s,ll){
  editing=s||null;tipRef=null;$("fE").textContent="";
  $("fT").innerHTML=s?"<b>ここ！</b>を編集":"<b>お店を地図に登録</b>";$("regSteps").hidden=$("regHint").hidden=!!s;$("fPop").hidden=!s;
  $("fS").textContent=s?"保存する":"地図に登録する";
  $("iN").value=s?.name||"";$("iA").value=s?.addr||"";$("iC").value=normCat(s?.cat||CATS[0]);$("iH").value=s?.how||HOWS[0];$("iM").value=s?.note||"";$("iU").value=s?.url||"";$("iTg").value=s?.tags||"";$("shrH").hidden=$("iC").value!=="神社・お寺";$("iWal").innerHTML=WALLETS.map(w=>`<label><input type="checkbox" value="${w}"${(s?.wallets||[]).includes(w)?" checked":""}> ${w}</label>`).join("");
  $("iDays").innerHTML=WD.map((d,i)=>`<label><input type="checkbox" value="${i}"${(s?.closed||[]).includes(i)?" checked":""}> ${d}</label>`).join("");
  $("iOpen").value=s?.open||"";$("iClose").value=s?.close||"";$("iHN").value=s?.hoursNote||"";
  const ownerOK=!s||s.by===me;$("iPromo").disabled=!ownerOK;$("iPU").disabled=!ownerOK;
  $("iPromo").value=s?.promo||"";$("iPU").value=s?.promoUntil?ymd(s.promoUntil):"";$("iPh").value=s?.photo||"";
  $("moreD").open=!!(s&&(s.open||s.promo||s.photo||(s.closed||[]).length));
  $("stF").hidden=!s;$("iSt").value=s?.st||"";$("iSU").value=s?.stUntil?ymd(s.stUntil):"";$("iSN").value=s?.stNote||"";$("iSUw").hidden=$("iSt").value!=="休業";
  $("iMob").checked=!!s?.mobile;$("iPlan").value=s?.plan||"";$("schL").innerHTML="";(s?.feed?[]:(s?.sched||[]).filter(x=>x&&x.d>=ymd(Date.now()))).forEach(x=>addSchRow(x));$("schFeedN").hidden=!s?.feed;$("schAdd").hidden=!!s?.feed;$("mobF").classList.toggle("open",!!s?.mobile);mobAddrUI();$("iTr").checked=trOn(s);$("iTU").value=trOn(s)?ymd(+s.trialUntil):"";$("trF").hidden=!trOn(s);
  $("iNet").innerHTML=NETS.map(n=>`<label><input type="checkbox" value="${n}"${(s?.payNet||[]).includes(n)?" checked":""}> ${n}</label>`).join("");
  $("iIg").value=s?.ig?"@"+s.ig:"";$("iXa").value=s?.xa?"@"+s.xa:"";$("iOc").checked=!!s?.oc;$("iOv").checked=!!s?.ov;$("iOvW").hidden=!(admin&&s);$("ocBox").hidden=!!s?.ov&&!admin;
  const canPay=!!profile.wa&&(!s||s.by===me);
  $("payOn").hidden=!canPay;$("payOff").hidden=canPay;
  $("iP").checked=!!(s&&s.pay&&s.pay===profile.wa);$("iPL").textContent=`このウォレット（${shortWa(profile.wa||"")}）で受け取る`;
  setTmp(s?[s.lat,s.lng]:(ll||map.getCenter()),false);pinSet=!!(s||ll);
  if(s)markers.get(s.id)?.setOpacity(.3);
  $("sheet").classList.add("open");setTimeout(()=>$("iN").focus(),50);
  tsAll();const dr=draftLoad();$("drB").hidden=!dr;tsAll();
  if(!s&&ll&&!dr){const r=await reverse(ll);if(r&&!$("iA").value)$("iA").value=r.text}
}
// ---- 時刻の入力：ブラウザの時刻欄は分が 59→00 とぐるぐる回って選びにくいので、「時」「分」の選択（00〜23・00〜59）にする
function tsWrap(inp){if(inp.dataset.ts)return;inp.dataset.ts="1";inp.type="hidden";
  const w=document.createElement("span");w.className="tsel"+(inp.classList.contains("schs")?" tsS":inp.classList.contains("sche")?" tsE":"");
  const o=(n)=>'<option value="">--</option>'+Array.from({length:n},(_,i)=>{const v=String(i).padStart(2,"0");return `<option value="${v}">${v}</option>`}).join("");
  w.innerHTML=`<select class="tsH" aria-label="時">${o(24)}</select><b>:</b><select class="tsM" aria-label="分">${o(60)}</select>`;
  inp.after(w);const h=w.querySelector(".tsH"),m=w.querySelector(".tsM");
  const put=()=>{if(h.value&&!m.value)m.value="00";inp.value=h.value&&m.value?h.value+":"+m.value:"";inp.dispatchEvent(new Event("input",{bubbles:true}))};
  h.onchange=put;m.onchange=put;tsSync(inp)}
function tsSync(inp){const w=inp.nextElementSibling;if(!w||!w.classList.contains("tsel"))return;const[a,b]=(inp.value||"").split(":");w.querySelector(".tsH").value=a||"";w.querySelector(".tsM").value=b||""}
function tsAll(){$("form").querySelectorAll("input.tsI").forEach(i=>{tsWrap(i);tsSync(i)})}
// ---- 入力の下書き：保存できなかった・閉じてしまったときに消えないよう、入力のたびに端末に残す（保存できたら消す）
const DRAFT_GROUPS=["iNet","iDays","iWal"];
function draftKey(){return "jpyc-draft-"+(editing?editing.id:"new")}
function draftSave(){try{const f={};$("form").querySelectorAll("input[id],select[id],textarea[id]").forEach(el=>{if(el.type==="file"||el.type==="password")return;f[el.id]=el.type==="checkbox"?el.checked:el.value});
  const g={};DRAFT_GROUPS.forEach(id=>{g[id]=[...$(id).querySelectorAll("input:checked")].map(x=>x.value)});
  const sc=[...$("schL").querySelectorAll(".schR")].map(r=>({d:r.querySelector(".schd").value,s:r.querySelector(".schs").value,e:r.querySelector(".sche").value,p:r.querySelector(".schp").value,a:r.querySelector(".scha").value}));
  const pin=pinSet&&tmp?[tmp.getLatLng().lat,tmp.getLatLng().lng]:null;
  if(!f.iN&&!f.iA&&!f.iM&&!sc.length)return;
  localStorage.setItem(draftKey(),JSON.stringify({t:Date.now(),f,g,sc,pin}))}catch{}}
function draftClear(k){try{localStorage.removeItem(k||draftKey())}catch{}}
function draftLoad(){let d=null;try{d=JSON.parse(localStorage.getItem(draftKey())||"null")}catch{}
  if(!d||Date.now()-d.t>14*864e5)return null;
  for(const[id,v]of Object.entries(d.f||{})){const el=$(id);if(!el||!$("form").contains(el))continue;if(el.type==="checkbox")el.checked=!!v;else el.value=v}
  for(const[id,vals]of Object.entries(d.g||{}))$(id)?.querySelectorAll("input[type=checkbox]").forEach(x=>{x.checked=vals.includes(x.value)});
  if((d.sc||[]).length){$("schL").innerHTML="";d.sc.forEach(x=>addSchRow(x))}
  $("mobF").classList.toggle("open",$("iMob").checked);mobAddrUI();$("trF").hidden=!$("iTr").checked;$("shrH").hidden=$("iC").value!=="神社・お寺";$("iSUw").hidden=$("iSt").value!=="休業";
  if(d.pin){setTmp(d.pin,false);pinSet=true;map.setView(d.pin,Math.max(map.getZoom(),15))}
  return d}
let draftT=0;["input","change"].forEach(ev=>$("form").addEventListener(ev,()=>{clearTimeout(draftT);draftT=setTimeout(draftSave,400)}));
$("drX").onclick=()=>{draftClear();const s=editing;openForm(s||undefined)};
function closeForm(){$("sheet").classList.remove("open");if(editing)markers.get(editing.id)?.setOpacity(1);editing=null;if(tmp){map.removeLayer(tmp);tmp=null}}
$("fX").onclick=closeForm;
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("sheet").classList.contains("open"))closeForm()});
$("sheet").addEventListener("click",e=>{if(e.target.id==="sheet"){$("sheet").classList.remove("open");say("看板を動かしたら「＋ お店を登録」で入力に戻れます",3500)}});
$("iGeo").onclick=async()=>{
  const b=$("iGeo");b.disabled=true;b.textContent="確認中…";
  try{const h=await getHere();setTmp([h.lat,h.lng]);map.setView([h.lat,h.lng],18);showMe(h.lat,h.lng);
    const r=await reverse(h);if(r)$("iA").value=r.text;$("fE").textContent="";
    say(r?"今いる場所に看板を置きました（住所も入れました。番地は必要なら足してください）":"今いる場所に看板を置きました",4500)}
  catch(err){geoErr(err)}finally{b.disabled=false;b.textContent="📍 今いる場所"}
};
$("iAB").onclick=async()=>{const pi=prefsIn($("iA").value);if(pi.length>1){$("fE").textContent=MULTI_PREF;return}const g=await geocode($("iA").value);if(g&&pi.length===1){const rv=await reverse(g);if(rv?.pref&&rv.pref!==pi[0]){$("fE").textContent=`「${PREFS[pi[0]-1]}」の住所ですが、見つかった場所は${PREFS[rv.pref-1]}でした。市区町村から書いてみてください`;return}}if(!g){$("fE").textContent="住所から場所を特定できませんでした。看板をドラッグして合わせてください。";return}
  $("fE").textContent="";setTmp([g.lat,g.lng]);map.setView([g.lat,g.lng],17);$("sheet").classList.remove("open");say("看板を置きました。ドラッグで調整し「＋ お店を登録」で戻る",4500)};
$("iC").addEventListener("change",()=>{$("shrH").hidden=$("iC").value!=="神社・お寺"});
$("adAlert").onclick=()=>{$("chatB").click();setTimeout(()=>document.querySelector('#cTabs [data-t="reports"]')?.click(),150)};
// ---- みんなの「使えた報告」
let feed=[],unsubFd=null,unsubFdLast=null;
const DEMO_FEED=()=>[{id:"f1",name:"みかん",spot:"d1",spotName:"サンプル珈琲店",pref:13,text:"レジでQRを出してもらって1分で完了。スムーズでした！",photo:"",at:Date.now()-3600e3},{id:"f2",name:"たろう",spot:"d2",spotName:"デモベーカリー",pref:13,text:"Polygonで払えた",photo:"",at:Date.now()-86400e3}];
function fdItem(f){const t=ms(f.at),mine=me&&f.by===me;return `<li><button type="button" class="lnk fdS" data-fdgo="${esc(f.spot)}" translate="no">✅ ${esc(f.spotName)}</button>${PREFS[f.pref-1]?` <small>${esc(PREFS[f.pref-1])}</small>`:""}
  <p class="fdT" translate="no">${esc(f.text)}</p>${f.photo&&PHOTO_RE.test(f.photo)?`<a href="${esc(f.photo)}" target="_blank" rel="noopener nofollow" class="lnk">📷 写真を見る</a> `:""}<small><span translate="no">${esc(f.name||"")}</span><span>さん</span> <span translate="no">${esc(md(t))}</span></small>${mine||admin?` <button type="button" class="lnk" data-fddel="${esc(f.id)}">削除</button>`:""}</li>`}
function renderFeed(){$("fdL").innerHTML=feed.length?feed.map(fdItem).join(""):'<li class="note2">まだ報告はありません。使えたお店で「ツカエタ」を押して、ひとことを残してみてください。</li>'}
function fdLastText(f){$("fdLast").textContent=f?`「${f.spotName}」${f.text}`:"まだありません。使えたら「ツカエタ」でひとこと残してね"}
function watchFeedLast(){if(DEMO){fdLastText(DEMO_FEED()[0]);return}if(!F||!DB||unsubFdLast)return;
  unsubFdLast=F.onSnapshot(F.query(F.collection(DB,"okfeed"),F.orderBy("at","desc"),F.limit(1)),snap=>{const d=snap.docs[0];fdLastText(d?{id:d.id,...d.data({serverTimestamps:"estimate"})}:null)},e=>{console.error(e);$("fdLast").textContent=""})}
function openFeed(){$("fdS").classList.add("open");
  if(DEMO){feed=DEMO_FEED();renderFeed();return}
  if(!F||!DB){feed=[];renderFeed();return}
  $("fdL").innerHTML='<li class="note2">読み込み中…</li>';
  // 6秒たっても届かないときは、サーバーから1回だけ読み直す（つながりが止まっている端末のため）
  const fq=F.query(F.collection(DB,"okfeed"),F.orderBy("at","desc"),F.limit(50));let got=false;
  setTimeout(async()=>{if(got||!$("fdS").classList.contains("open"))return;
    try{const sn=await F.getDocsFromServer(fq);if(got)return;got=true;feed=sn.docs.map(d=>({id:d.id,...d.data({serverTimestamps:"estimate"})}));renderFeed()}
    catch(e){console.error(e);if(!got)$("fdL").innerHTML='<li class="note2">読み込めませんでした。通信のよい場所で、もう一度開いてください。</li>'}},6000);
  if(unsubFd)unsubFd();unsubFd=F.onSnapshot(fq,snap=>{if(snap.metadata&&snap.metadata.fromCache&&!snap.docs.length)return;got=true;feed=snap.docs.map(d=>({id:d.id,...d.data({serverTimestamps:"estimate"})}));renderFeed()},e=>{console.error(e);$("fdL").innerHTML='<li class="note2">読み込めませんでした</li>'})}
const closeFeed=()=>{$("fdS").classList.remove("open");if(unsubFd){unsubFd();unsubFd=null}};
$("fdStrip").onclick=openFeed;$("fdX").onclick=closeFeed;
$("fdS").addEventListener("click",async e=>{if(e.target.id==="fdS"){closeFeed();return}
  const g=e.target.closest("[data-fdgo]");if(g){const x=spots.find(y=>y.id===g.dataset.fdgo);if(x){closeFeed();if(document.body.classList.contains("listOpen"))$("sideT").click();focusSpot(x)}else say("この看板はもうありません");return}
  const d=e.target.closest("[data-fddel]");if(d&&confirm("この報告を削除しますか？")){if(DEMO){feed=feed.filter(f=>f.id!==d.dataset.fddel);renderFeed();return}try{await F.deleteDoc(F.doc(DB,"okfeed",d.dataset.fddel));say("削除しました")}catch{say("削除できませんでした")}}});
// ---- 登録が終わったら「Xで知らせる」
let dnUrl="";
function openDone(o){
  const pref=o.pref?(PREFS[o.pref-1]||""):"";
  dnUrl=o.kind==="net"?SITE_URL+"area/online":(o.id&&!String(o.id).startsWith("l")?SITE_URL+"s/"+encodeURIComponent(o.id):SITE_URL);
  $("dnP").textContent=o.kind==="net"?`「${o.name}」をネットのお店に登録しました。`:`「${o.name}」${pref?"（"+pref+"）":""}を地図に登録しました。`;
  const t=o.kind==="net"?`JPYCで払えるネットショップを登録しました！\n「${o.name}」\n#JPYC #JPYCツカエルMAP`:`JPYCで払えるお店を地図に登録しました！\n「${o.name}」${pref?"（"+pref+"）":""}\n#JPYC #JPYCツカエルMAP`;
  $("dnX").href="https://x.com/intent/post?text="+encodeURIComponent(t)+"&url="+encodeURIComponent(dnUrl);
  $("dnPop").hidden=o.kind==="net";$("dnPop").href="/pop"+(o.id&&!String(o.id).startsWith("l")?"?id="+encodeURIComponent(o.id):"");
  $("dnS").classList.add("open");
}
const closeDone=()=>$("dnS").classList.remove("open");
$("dnClose").onclick=closeDone;$("dnX").addEventListener("click",()=>setTimeout(closeDone,300));
$("dnS").addEventListener("click",e=>{if(e.target.id==="dnS")closeDone()});
$("dnC").onclick=async()=>{try{await navigator.clipboard.writeText(dnUrl);say("リンクをコピーしました")}catch{say(dnUrl,6000)}};
// ---- ログインなしの「お店の情報提供」（中継サーバー経由で運営に届く）
function openTip(){$("lm").classList.remove("open");$("tpE").textContent="";["tpN","tpP","tpM","tpU","tpHp"].forEach(i=>$(i).value="");$("tpF").hidden=false;$("tpDone").hidden=true;$("tpS").classList.add("open");setTimeout(()=>$("tpN").focus(),50)}
const closeTip=()=>$("tpS").classList.remove("open");
document.addEventListener("click",e=>{if(e.target.closest("[data-tip]"))openTip()});
$("tpX").onclick=closeTip;$("tpS").addEventListener("click",e=>{if(e.target.id==="tpS")closeTip()});
$("tpF").addEventListener("submit",async e=>{e.preventDefault();
  const name=$("tpN").value.trim(),place=$("tpP").value.trim(),url=$("tpU").value.trim(),note=$("tpM").value.trim();
  if(!name){$("tpE").textContent="店名を入れてください";return}
  if(!place&&!url){$("tpE").textContent="エリア・住所か、お店のURLのどちらかを入れてください";return}
  if(url&&!/^https:\/\/[^\s<>"]+\.[^\s<>"]+$/.test(url)){$("tpE").textContent="URLは https:// から入れてください";return}
  if($("tpHp").value){$("tpF").hidden=true;$("tpDone").hidden=false;return}
  if(DEMO){$("tpF").hidden=true;$("tpDone").hidden=false;return}
  const btn=$("tpG");btn.disabled=true;$("tpE").textContent="";
  try{let idt="";try{if(curUser)idt=await curUser.getIdToken()}catch{}
    const r=await fetch(window.X_LOGIN_URL.replace(/\/$/,"")+"/tip",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({name:name.slice(0,60),place:(place||"URLを参照").slice(0,120),note:("[お店見つけた] "+note).trim().slice(0,300),url:url.slice(0,200),hp:$("tpHp").value,kind:"found",idt})});
    if(r.status===429){$("tpE").textContent="続けて送られています。しばらくしてからもう一度お試しください";return}
    if(!r.ok)throw 0;$("tpF").hidden=true;$("tpDone").hidden=false}
  catch{$("tpE").textContent="送れませんでした。電波の良いところでもう一度お試しください"}
  finally{btn.disabled=false}});
$("tpMore").onclick=()=>openTip();$("tpBack").onclick=closeTip;
document.addEventListener("click",e=>{if(e.target.closest("[data-reg]")){if(netMode){openNetForm();return}if(document.body.classList.contains("listOpen"))$("sideT").click();$("addB").onclick()}});
$("addB").onclick=()=>{if(netMode&&!tmp){openNetForm();return}if(!needLogin())return;if(tmp&&!$("sheet").classList.contains("open")){$("sheet").classList.add("open");return}openForm(null)};
map.on("click",e=>{if($("sheet").classList.contains("open"))return;if(tmp){tmp.setLatLng(e.latlng);return}
  if(fb&&!me)return;
  if(map.getZoom()<14){map.flyTo(e.latlng,Math.min(map.getZoom()+3,16),{duration:.6});say("もう少し拡大してから押すと、看板を立てられます");return}openForm(null,e.latlng)});
$("form").addEventListener("submit",async e=>{
  e.preventDefault();
  const name=$("iN").value.trim(),url=$("iU").value.trim();let addr=$("iA").value.trim();
  const mobOn=$("iMob").checked,pIn0=prefsIn(addr);
  // 移動販売：住所は空でも、エリア（東京・埼玉など）でもよい。看板は出店予定の場所か、置いた場所に立てる
  const area=mobOn&&(!addr||pIn0.length>1);
  if(!name||(!addr&&!mobOn)){$("fE").textContent="名前と住所を入れてください";return}
  const pIn=area?[]:pIn0;if(pIn0.length>1&&!area){$("fE").textContent=MULTI_PREF;return}
  if(url&&!/^https:\/\//.test(url)){$("fE").textContent="URLは https:// で始まるものにしてください";return}
  if(area){if(!addr)addr=MOB_ADDR;
    if(!editing&&!pinSet){let g=null;
      for(const r of $("schL").querySelectorAll(".schR")){const p=r.querySelector(".schp").value.trim(),pa=r.querySelector(".scha").value.trim();if(!p&&!pa)continue;
        if(r.dataset.p===p+"|"+pa&&r.dataset.lat){g={lat:+r.dataset.lat,lng:+r.dataset.lng};break}
        try{g=(pa&&await geocode(pa))||(p&&await geocode(p))}catch{}if(g)break}
      if(!g||!(g.lat>=20&&g.lat<=46&&g.lng>=122&&g.lng<=154)){$("fE").textContent="移動販売は、下の「＋ 出店予定を追加」で出店場所を1つ入れるか、「📍 今いる場所」を押すか、地図で看板を置いてください";return}
      setTmp([g.lat,g.lng]);map.setView([g.lat,g.lng],15)}}
  else if(!editing&&!pinSet){const g=await geocode(addr);
    if(!g||!(g.lat>=20&&g.lat<=46&&g.lng>=122&&g.lng<=154)){$("fE").textContent="看板の場所がまだ決まっていません。住所の下の「🗺️ 住所の場所へ」か「📍 今いる場所」を押すか、地図で看板をドラッグしてください";return}
    setTmp([g.lat,g.lng]);map.setView([g.lat,g.lng],17)}
  const ll=tmp.getLatLng();let pref=area?0:(prefOf(addr)||(pIn.length===1?pIn[0]:0));const rv=await reverse(ll);
  if(pref&&rv?.pref&&rv.pref!==pref){$("fE").textContent=`住所は${PREFS[pref-1]}ですが、看板が${PREFS[rv.pref-1]}に置かれています。住所の下の「🗺️ 住所の場所へ」を押すか、看板をドラッグして合わせてください`;return}
  if(!pref)pref=rv?.pref||0;
  const body={name,addr,cat:$("iC").value,how:$("iH").value,note:$("iM").value.trim(),url,lat:+ll.lat.toFixed(6),lng:+ll.lng.toFixed(6),pref};
  body.oc=$("iOc").checked;if(editing&&admin)body.ov=$("iOv").checked;
  if($("iTr").checked){const v=$("iTU").value;if(!v){$("fE").textContent="実証実験の最後の日を入れてください";return}
    const t=new Date(v+"T23:59:59+09:00").getTime();if(!(t>Date.now())){$("fE").textContent="実証実験の最後の日は、今日以降の日付にしてください";return}
    if(t>Date.now()+730*864e5){$("fE").textContent="実証実験の最後の日は、2年以内にしてください";return}body.trialUntil=t}else body.trialUntil=0;
  {const ig=normIg($("iIg").value);if(ig&&!IG_RE.test(ig)){$("fE").textContent="Instagramは @ユーザー名 か、プロフィールのURLを入れてください";return}body.ig=ig}
  {const xa=normXa($("iXa").value);if(xa&&!XA_RE.test(xa)){$("fE").textContent="Xは @ユーザー名 か、プロフィールのURLを入れてください";return}body.xa=xa}
  const ph=$("iPh").value.trim();
  if(ph&&!PHOTO_RE.test(ph)){$("fE").textContent="写真はXかInstagramの投稿URL（https://〜）を入れてください";return}
  body.open=$("iOpen").value||"";body.close=$("iClose").value||"";
  body.closed=[...$("iDays").querySelectorAll("input:checked")].map(x=>+x.value);
  body.hoursNote=[...$("iHN").value.trim()].slice(0,60).join("");body.photo=ph;body.tags=[...$("iTg").value.replace(/\s+/g," ").trim()].slice(0,60).join("");body.wallets=[...$("iWal").querySelectorAll("input:checked")].map(x=>x.value).filter(w=>WALLETS.includes(w));
  if(!editing||editing.by===me){
    body.promo=[...$("iPromo").value.trim()].slice(0,60).join("");
    const pu=$("iPU").value;body.promoUntil=body.promo&&pu?new Date(pu+"T23:59:59").getTime():0;
    if(body.promo&&!pu){$("fE").textContent="キャンペーンの期限を入れてください";return}
    if(body.promoUntil&&body.promoUntil>Date.now()+90*86400000){$("fE").textContent="キャンペーンの期限は90日以内にしてください";return}
  }
  if(editing){
    body.st=$("iSt").value;body.stNote=body.st?[...$("iSN").value.trim()].slice(0,100).join(""):"";
    const su=$("iSU").value;body.stUntil=body.st==="休業"&&su?new Date(su+"T23:59:59").getTime():0;
    if(body.stUntil&&body.stUntil<Date.now()){$("fE").textContent="休業の終わりは今日以降の日付にしてください";return}
    if(body.stUntil>Date.now()+180*86400000){$("fE").textContent="休業の終わりは180日以内にしてください（わからなければ空のままで大丈夫です）";return}
  }
  body.mobile=$("iMob").checked;body.plan=body.mobile?[...$("iPlan").value.trim()].slice(0,200).join(""):"";
  body.sched=[];
  if(body.mobile){const rs=await readSched($("schL"));if(rs.err){$("fE").textContent=rs.err;return}body.sched=rs.sched}
  if(!editing)body.liveUntil=0;else if(!body.mobile)body.liveUntil=0;
  body.payNet=[...$("iNet").querySelectorAll("input:checked")].map(x=>x.value);
  if(fb){
    const keepPay=editing&&editing.by!==me;// 管理者が他人の看板を直すときは支払い先に触らない
    if(!keepPay){const on=!$("payOn").hidden&&$("iP").checked;body.pay=on?profile.wa:"";
      if(on&&!body.payNet.length){$("fE").textContent="支払いQRを出すときは、使えるチェーンを1つ以上選んでください";return}}
  }
  const wasEdit=!!editing;$("fS").disabled=true;
  try{
    if(editing)await store.update(editing.id,{...body,ck:Math.round(srvNow())});
    let ref=null;if(!editing)ref=await store.add({...body,by:me,at:srvNow(),ok:[],ng:[],...(fb?{xh:profile.xh||"",xid:profile.xid||"",wa:profile.wa||""}:{})});
    draftClear(wasEdit?"jpyc-draft-"+editing?.id:"jpyc-draft-new");closeForm();if(wasEdit)say("更新しました");else{openDone({kind:"spot",name:body.name,pref:body.pref,id:ref&&ref.id});tipDone()}
  }catch(err){console.error(err);$("fE").textContent="保存できませんでした。もう一度お試しください（"+String(err&&(err.code||err.message)||err).slice(0,120)+(Math.abs(clockOff)>60000?"・端末の時計が"+Math.round(clockOff/60000)+"分ずれています":"")+"）"}
  finally{$("fS").disabled=false}
});
// Firestore の1日の無料枠を使い切ったとき（太平洋時間の0時＝日本の17時ごろに戻る）
const quotaErr=e=>/resource-exhausted|quota/i.test(String(e&&(e.code||e.message)||e));
async function vote(id,v){
  const s=spots.find(x=>x.id===id);if(!s||!needLogin())return;
  const ok=new Set(s.ok||[]),ng=new Set(s.ng||[]);const A=v==="ok"?ok:ng,B=v==="ok"?ng:ok;
  if(A.has(me))A.delete(me);else{A.add(me);B.delete(me)}
  if(v==="ok"&&ok.has(me))logStamp(s);
  try{await store.vote(id,[...ok],[...ng],v==="ok"&&ok.has(me));if(v==="ok"&&ok.has(me)){$("okShare").href=tsukaetaShareUrl(s);openOkNote(s)}}catch(e){say(quotaErr(e)?"いまアクセスが集中していて、記録できませんでした。夕方5時ごろ以降に、もう一度押してください":"記録できませんでした（"+String(e&&(e.code||e.message)||e).slice(0,60)+"）",8000)}
}
// ---------- BOくんのスタンプ帳：「ツカエタ」を押したお店が集まる ----------
const RANKS=[[0,"見習い前"],[1,"見習い"],[3,"修行中"],[5,"一人前"],[10,"達人"],[20,"名人"],[50,"JPYC和尚"]];
// スタンプ帳：地図のお店とネットのお店、両方の「ツカエタ」
const stampSpots=extra=>{const a=me?spots.filter(x=>(x.ok||[]).includes(me)):[];if(me)for(const o of (typeof onlineList!=="undefined"&&onlineList)||[])if((o.ok||[]).includes(me))a.push({id:o.id,name:o.name,net:true});if(extra&&!a.some(x=>x.id===extra.id))a.unshift(extra);return a};
function rankOf(n){let r=RANKS[0],nx=null;for(const x of RANKS){if(n>=x[0])r=x;else{nx=x;break}}return{r,nx}}
// ---- 称号（アプリ内。自分の登録・ツカエタ・都道府県・報告の数から計算）
const TITLES=[
  ["reg",1,"🌱","はじめての登録","お店を1軒登録"],["reg",5,"🗺️","地図の仲間","お店を5軒登録"],["reg",10,"🛠️","地図職人","お店を10軒登録"],["reg",30,"👑","地図の名人","お店を30軒登録"],
  ["ok",1,"✅","はじめてのツカエタ","ツカエタを1回"],["ok",10,"☕","常連さん","ツカエタを10軒"],["ok",30,"💴","JPYCマスター","ツカエタを30軒"],
  ["pref",3,"🚃","旅するJPYC","3都道府県で使う"],["pref",10,"🧭","全国行脚","10都道府県で使う"],
  ["net",1,"🛍️","ネットの案内人","ネットショップを1件登録"],["rep",1,"📣","報告デビュー","使えた報告を1回"],["rep",10,"📰","JPYC記者","使えた報告を10回"]];
let myRepN=null;
async function loadMyRep(){if(!me||DEMO||!F||!DB)return;try{const q=await F.getCountFromServer(F.query(F.collection(DB,"okfeed"),F.where("by","==",me)));myRepN=q.data().count}catch(e){myRepN=null}}
function myCounts(){const ok=stampSpots();return{reg:me?spots.filter(x=>x.by===me).length:0,ok:ok.length,pref:new Set(ok.map(x=>x.pref).filter(Boolean)).size,net:me?onlineList.filter(o=>o.by===me).length:0,rep:myRepN||0}}
function renderTitles(){const c=myCounts();let got=0;
  $("stTt").innerHTML=TITLES.map(([k,n,ic,name,cond])=>{const on=c[k]>=n;if(on)got++;return `<li class="${on?"on":""}"><span class="ic">${on?ic:"🔒"}</span><b>${esc(name)}</b><small>${esc(cond)}${on?"":`<i>（あと${n-c[k]}）</i>`}</small></li>`}).join("");
  $("stTtN").textContent=got;$("stTtM").textContent=TITLES.length}
function openStamps(){
  const a=stampSpots(),n=a.length,{r,nx}=rankOf(n),pref=new Set(a.map(x=>x.pref)).size;
  $("stSay").innerHTML=!me?"ログインして、お店で「ツカエタ」を押すと、ここにスタンプがたまるよ。いっしょに回ろう！"
    :n===0?"まだスタンプがないね。近くのお店でJPYCを使って「ツカエタ」を押してみよう！"
    :nx?`${esc(r[1])}だね！あと<b>${nx[0]-n}軒</b>で「${esc(nx[1])}」になれるよ。`
    :`すごい！「${esc(r[1])}」だ。もう教えることはないよ…。`;
  $("stSum").innerHTML=`<span><b>${n}</b>軒</span><span><b>${pref}</b>都道府県</span><span class="rk">${esc(r[1])}</span>`+(nx?`<i class="bar"><i style="width:${Math.round(100*(n-r[0])/(nx[0]-r[0]))}%"></i></i>`:"");
  const empty=Math.max(nx?nx[0]-n:0,n%5?5-n%5:0,n?0:3);
  $("stL").innerHTML=a.map((x,i)=>`<li><button type="button" class="st" data-stg="${esc(x.id)}" style="--r:${(i*37%13)-6}deg"><span translate="no">${esc(x.name)}</span><small>${x.net?"🛍️ ネット":esc((PREFS[x.pref-1]||"").replace(/[都府県]$/,""))}</small></button></li>`).join("")
    +Array.from({length:empty},()=>'<li><span class="st no" aria-hidden="true"></span></li>').join("");
  $("stShare").href=xPostUrl(stampBookShareText({count:n,rank:r[1],lang:shareLang()}),SITE_URL);
  $("stShare").hidden=!n;$("stCert").hidden=!n;renderTitles();if(myRepN===null)loadMyRep().then(()=>{if($("stS").classList.contains("open"))renderTitles()});
  const ms=missionNow();
  $("stMs").innerHTML=me?`<b>${ms.m}月のミッション</b><span>${esc(ms.M.t)}</span><span class="${ms.ok?"done":"todo"}">${ms.ok?"達成！":"挑戦中"}</span>${ms.cnt?`<small>これまでの達成：${ms.cnt}回</small>`:""}`:`<b>${ms.m}月のミッション</b><span>${esc(ms.M.t)}</span><small>ログインすると挑戦できます</small>`;
  drawTiles(new Set(a.map(x=>x.pref)));
  renderSbt();
  $("stS").classList.add("open");
  if(!me)requestAnimationFrame(()=>{const el=$("stSbt");if(el&&$("stS").classList.contains("open"))el.scrollIntoView({block:"nearest"})});
  loadMySbt().then(()=>{if($("stS").classList.contains("open"))renderSbt()});
}
const closeStamps=()=>$("stS").classList.remove("open");
// --- 端末に残す記録（ミッションの判定に使う）
function lsGet(k,d=null){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch{return d}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
function logStamp(s){const a=lsGet("jpyc-stamplog",[]);if(!a.some(x=>x.id===s.id&&x.u===me)){a.push({id:s.id,u:me,t:Date.now(),cat:s.cat,pref:s.pref});lsSet("jpyc-stamplog",a.slice(-500))}}
const ymKey=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");
// --- 今月のミッション（毎月かわる）
const MISSIONS=[
  {t:"新しいお店で1回JPYCを使おう",ok:(m)=>m.length>=1},
  {t:"カフェ・バーでJPYCを使おう",ok:(m)=>m.some(x=>x.cat==="カフェ・バー")},
  {t:"飲食のお店でJPYCを使おう",ok:(m)=>m.some(x=>x.cat==="飲食")},
  {t:"今月2軒まわろう",ok:(m)=>m.length>=2},
  {t:"小売・ショップでJPYCを使おう",ok:(m)=>m.some(x=>x.cat==="小売・ショップ")},
  {t:"まだ行っていない都道府県で使おう",ok:(m,old)=>m.some(x=>!old.has(x.pref))}];
function missionNow(){
  const d=new Date(),ym=ymKey(d),M=MISSIONS[(d.getFullYear()*12+d.getMonth())%MISSIONS.length];
  const log=lsGet("jpyc-stamplog",[]).filter(x=>x.u===me),cur=log.filter(x=>ymKey(new Date(x.t))===ym&&spots.some(y=>y.id===x.id));
  const curIds=new Set(cur.map(x=>x.id)),old=new Set(stampSpots().filter(x=>!curIds.has(x.id)).map(x=>x.pref));
  const done=lsGet("jpyc-mission-done",[]);let ok=done.includes(me+"@"+ym);
  if(!ok&&me&&M.ok(cur,old)){ok=true;done.push(me+"@"+ym);lsSet("jpyc-mission-done",done)}
  return{M,ok,m:d.getMonth()+1,cnt:done.filter(x=>x.startsWith(me+"@")).length};
}
// --- 制覇マップ（都道府県のタイル地図）
const TILE={北海道:[12,0],青森県:[12,2],秋田県:[11,3],岩手県:[12,3],山形県:[11,4],宮城県:[12,4],石川県:[9,5],富山県:[10,5],新潟県:[11,5],福島県:[12,5],島根県:[4,6],鳥取県:[5,6],福井県:[8,6],岐阜県:[9,6],長野県:[10,6],群馬県:[11,6],栃木県:[12,6],山口県:[3,7],広島県:[4,7],岡山県:[5,7],兵庫県:[6,7],京都府:[7,7],滋賀県:[8,7],愛知県:[9,7],山梨県:[10,7],埼玉県:[11,7],茨城県:[12,7],佐賀県:[1,8],福岡県:[2,8],大阪府:[6,8],奈良県:[7,8],三重県:[8,8],静岡県:[9,8],神奈川県:[10,8],東京都:[11,8],千葉県:[12,8],長崎県:[0,9],熊本県:[1,9],大分県:[2,9],愛媛県:[4,9],香川県:[5,9],和歌山県:[6,9],鹿児島県:[1,10],宮崎県:[2,10],高知県:[4,10],徳島県:[5,10],沖縄県:[0,12]};
function drawTiles(prefs){
  $("stMapN").textContent=prefs.size;
  $("stMap").innerHTML=PREFS.map((n,i)=>{const t=TILE[n];if(!t)return"";const on=prefs.has(i+1);return`<i class="${on?"on":""}" translate="no" style="grid-column:${t[0]+1};grid-row:${t[1]+1}" title="${esc(n)}${on?"（制覇）":""}">${esc(n.replace(/[都府県]$/,"").slice(0,2))}</i>`}).join("");
}
// ---- Frog BO 記念SBT（Polygon・譲渡不可）。1店舗でブロンズ、3店舗でシルバー、5店舗でゴールド、10店舗でプラチナ、20店舗でダイヤモンド、30店舗でレインボー
const SBT_TIERS=[["bronze","ブロンズ","初ツカエタ",1],["silver","シルバー","旅人",3],["gold","ゴールド","開拓マスター",5],["platinum","プラチナ","",10],["diamond","ダイヤモンド","",20],["rainbow","レインボー","",30]];
const SBT_ADDR=/^0x[0-9a-fA-F]{40}$/i;
// 管理画面の配布ショートカットだけ。一般の地図利用者には出さない。
const SBT_AIRDROP_URL="https://thirdweb.com/team/jpycmap/JPYC-MAP-2d088a/contract/polygon/0x3e25C1e49b00E1637e144d510998b685Ce38F9CD/nfts";
const sbtNorm=v=>{const s=String(v??"").replace(/\s+/g,"");return SBT_ADDR.test(s)?"0x"+s.slice(2).toLowerCase():""};
let sbtMine=new Set(),sbtSent=new Set(),sbtSeen=new Set(),sbtLoadedFor="",sbtLoadedAt=0;
function sbtBag(){const a=lsGet("jpyc-sbt",{});return a&&typeof a==="object"&&!Array.isArray(a)?a:{}}
function sbtReadLocal(){if(!me)return{tiers:[],sent:[],seen:[]};const v=sbtBag()[me];if(Array.isArray(v))return{tiers:v,sent:[],seen:[]};const A=x=>Array.isArray(x)?x:[];return{tiers:A(v&&v.tiers),sent:A(v&&v.sent),seen:A(v&&v.seen)}}
function sbtWriteLocal(){if(!me)return;const a=sbtBag();a[me]={tiers:[...sbtMine],sent:[...sbtSent],seen:[...sbtSeen]};lsSet("jpyc-sbt",a)}
async function loadMySbt(){
  if(!me){sbtMine=new Set();sbtSent=new Set();return}
  const loc=sbtReadLocal();sbtMine=new Set(loc.tiers);sbtSent=new Set(loc.sent);sbtSeen=new Set(loc.seen);
  // 前から配布済みだった分は「お知らせ済み」にしておく（この機能より前の配布で、今さら知らせない）
  if(!loc.seen.length&&loc.sent.length)loc.sent.forEach(t=>sbtSeen.add(t));
  if(DEMO||!F||!DB||(sbtLoadedFor===me&&Date.now()-sbtLoadedAt<10*60000))return;
  try{const q=await F.getDocs(F.query(F.collection(DB,"sbt"),F.where("by","==",me)));
    q.forEach(d=>{const x=d.data();if(x.tier){sbtMine.add(x.tier);if(x.sent)sbtSent.add(x.tier)}});
    sbtWriteLocal();sbtLoadedFor=me;sbtLoadedAt=Date.now();sbtNewNotice()}catch(e){console.error(e)}
}
// 配布された記念SBTのお知らせ（申請した本人に、スタンプ帳とひとことで伝える）
const sbtNewTiers=()=>[...sbtSent].filter(t=>!sbtSeen.has(t));
const sbtTierNames=ts=>ts.map(t=>(SBT_TIERS.find(x=>x[0]===t)||[])[1]||t).join("・");
let sbtToldAt=0;
function sbtNewNotice(){const nt=sbtNewTiers();if(!nt.length||Date.now()-sbtToldAt<60000)return;sbtToldAt=Date.now();
  if(!$("stS").classList.contains("open"))say(`🎉 記念SBT（${sbtTierNames(nt)}）を配布しました！スタンプ帳で見られます`,6000)}
function sbtNewHtml(){const nt=sbtNewTiers();if(!nt.length)return"";
  return `<div class="sbtNew" role="status"><b>🎉 記念SBT（${esc(sbtTierNames(nt))}）を配布しました！</b><span>申請ありがとうございました。Polygonのウォレットで、Frog BOのバッジが届いているか見てみてね。</span><button type="button" class="btn alt" data-sbtseen>OK</button></div>`}
document.addEventListener("click",e=>{if(!e.target.closest("[data-sbtseen]"))return;sbtNewTiers().forEach(t=>sbtSeen.add(t));sbtWriteLocal();if($("stSbtN"))$("stSbtN").innerHTML=""});
function sbtProgress(n){
  const next=SBT_TIERS.find(t=>n<t[3]);
  if(!next)return{text:"レインボーまで到達しました",pct:100};
  const prev=[...SBT_TIERS].reverse().find(t=>n>=t[3]);
  const from=prev?prev[3]:0,pct=Math.max(0,Math.min(100,Math.round(100*(n-from)/(next[3]-from))));
  const tl=t=>t[2]?t[1]+"（"+t[2]+"）":t[1];
  return{text:prev?`${prev[1]}達成。あと${next[3]-n}店舗で${tl(next)}`:`あと${next[3]-n}店舗で${tl(next)}`,pct};
}
function renderSbt(){
  const n=stampSpots().length,{text,pct}=sbtProgress(n),box=$("stSbtL");if(!box)return;
  if($("stSbtN"))$("stSbtN").innerHTML=sbtNewHtml();
  box.innerHTML=SBT_TIERS.map(([id,name,title,need])=>{
    const got=sbtMine.has(id),open=n>=need&&!got,sent=sbtSent.has(id);
    const st=got?(sent?"配布済み":"申請済み"):open?"申請できる":"未達成";
    return `<li class="${id} ${got?"got":open?"open":"lock"}"><picture><source srcset="sbt/${id}.webp" type="image/webp"><img src="sbt/${id}.png" alt="${esc(name)}のFrog BO記念バッジ" width="96" height="96" loading="lazy"></picture><b>${esc(name)}</b><small>${title?esc(title)+"・":""}${need}店舗</small><span class="stt">${st}</span></li>`}).join("");
  $("stSbtP").innerHTML=`<span>${esc(text)}</span><i class="bar" aria-hidden="true"><i style="width:${pct}%"></i></i>`;
  $("stSbtB").hidden=!SBT_TIERS.some(([id,,,need])=>n>=need&&!sbtMine.has(id));
  if($("stLoginB"))$("stLoginB").hidden=!!me;
  paintStampNav();
}
paintStampNav=function(){
  const n=me?stampSpots().length:0,claim=!!me&&SBT_TIERS.some(([id,,,need])=>n>=need&&!sbtMine.has(id));
  for(const b of document.querySelectorAll(".stpGo")){
    const c=b.querySelector(".stpC");if(c){c.hidden=n<1;c.textContent=n>99?"99+":String(n)}
    const d=b.querySelector(".stpDot");if(d)d.hidden=!claim;
    if(claim)b.title="申請できる記念SBTがあります";else b.removeAttribute("title");
  }
  const md=$("stpMenuDot");if(md)md.hidden=!claim;
  syncMenuAlerts();
};
// 申請できる階級（extra：押したばかりでまだ一覧に反映されていないお店）
const sbtOpenTiers=extra=>{if(!me)return[];const n=stampSpots(extra).length;return SBT_TIERS.filter(([id,,,need])=>n>=need&&!sbtMine.has(id))};
function openSbtForm(extra){
  const n=stampSpots(extra&&extra.id?extra:undefined).length,open=SBT_TIERS.filter(([id,,,need])=>n>=need&&!sbtMine.has(id));
  if(!open.length){say("申請できる階級はありません");return}
  $("sbE").textContent="";$("sbDone").hidden=true;$("sbDone").textContent="";$("sbGo").hidden=false;$("sbGo").disabled=false;
  $("sbTierL").innerHTML=open.map(([id,name,title,need])=>`<label><input type="checkbox" name="tier" value="${id}" checked> ${esc(name)}（${title?esc(title)+"・":""}${need}店舗）</label>`).join("");
  if(!$("sbW").value&&sbtNorm(profile.wa))$("sbW").value=sbtNorm(profile.wa);
  if(!$("sbN").value)$("sbN").value=profile.xh?"@"+profile.xh:(profile.name||"");
  $("sbS").classList.add("open");setTimeout(()=>$("sbW").focus(),50);
}
const SBT_ERR={quota:"いまアクセスが集中していて、申請を受け付けられませんでした。夕方5時ごろ以降に、もう一度お試しください",bad_wallet:"ウォレットアドレスは 0x ではじまる42文字（0xと16進数40桁）で入れてください",bad_tier:"申請する階級を選んでください",auth:"ログインしてから申請してください",locked:"ツカエタの数がまだ足りないようです。少し待ってからもう一度お試しください",busy:"しばらくしてからもう一度お試しください",save:"申請を送れませんでした。時間をおいてもう一度お試しください",origin:"今は申請を受け付けていません"};
const sbtNoteSaved=(saved,already)=>saved.length?"申請を受け付けました。月1〜2回のまとめて配布で、このウォレットに届きます。":already.length?"この階級は、このアカウントかこのアドレスですでに申請済みです。":SBT_ERR.locked;
$("stSbtB").onclick=()=>openSbtForm();
$("stLoginB").onclick=()=>openLoginMenu();
document.addEventListener("click",e=>{if(e.target.closest(".stpGo"))openStamps()});
if(/^#stamps?$/.test(location.hash))setTimeout(()=>{if(!$("stS").classList.contains("open"))openStamps()},0);
$("sbX").onclick=()=>$("sbS").classList.remove("open");
$("sbS").addEventListener("click",e=>{if(e.target.id==="sbS")$("sbS").classList.remove("open")});
$("sbW").addEventListener("input",()=>{const v=$("sbW").value.trim();if(!v||sbtNorm(v)){if($("sbE").textContent===SBT_ERR.bad_wallet)$("sbE").textContent="";return}if(v.length>=42||(v.length>1&&!/^0x/i.test(v.replace(/\s+/g,""))))$("sbE").textContent=SBT_ERR.bad_wallet});
$("sbF").addEventListener("submit",async e=>{
  e.preventDefault();
  const tiers=[...$("sbTierL").querySelectorAll("input:checked")].map(x=>x.value),address=sbtNorm($("sbW").value);
  if(!tiers.length){$("sbE").textContent=SBT_ERR.bad_tier;return}
  if(!address){$("sbE").textContent=SBT_ERR.bad_wallet;return}
  const nick=[...$("sbN").value.trim()].slice(0,40).join("");
  if(DEMO){tiers.forEach(t=>sbtMine.add(t));sbtWriteLocal();renderSbt();$("sbE").textContent="";$("sbDone").hidden=false;$("sbDone").textContent="見本なので送信はしていません。本番ではこのまま申請が届きます。";$("sbGo").hidden=true;return}
  if(!me){$("sbE").textContent=SBT_ERR.auth;return}
  if(!window.X_LOGIN_URL){$("sbE").textContent=SBT_ERR.origin;return}
  let idt="";try{if(curUser)idt=await curUser.getIdToken()}catch{}
  if(!idt){$("sbE").textContent=SBT_ERR.auth;return}
  $("sbGo").disabled=true;$("sbE").textContent="";
  try{const r=await fetch(window.X_LOGIN_URL.replace(/\/$/,"")+"/sbt",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({tiers,address,nick,hp:$("sbHp").value,idt})});
    const j=await r.json().catch(()=>({}));
    const saved=Array.isArray(j.saved)?j.saved:[],already=Array.isArray(j.already)?j.already:[];
    saved.forEach(t=>sbtMine.add(t));already.forEach(t=>sbtMine.add(t));
    if(saved.length||already.length)sbtWriteLocal();renderSbt();
    if(!r.ok&&!saved.length&&!already.length){$("sbE").textContent=SBT_ERR[j.error]||SBT_ERR.save;return}
    $("sbDone").hidden=false;$("sbDone").textContent=sbtNoteSaved(saved,already);if(saved.length)$("sbGo").hidden=true}
  catch{$("sbE").textContent=SBT_ERR.save}
  finally{$("sbGo").disabled=false}
});
// --- おみくじ（1日1回）
const FORTUNE=[["大吉",15,"今日はなにをやってもうまくいく日。"],["中吉",25,"いい出会いがありそうな日。"],["小吉",25,"小さな幸せが待っている日。"],["吉",25,"おだやかで、ほっとできる日。"],["末吉",10,"あとからじわじわ良くなる日。"]];
// BOくんのありがたいひとこと（禅の言葉）
const ZEN=[["日日是好日","にちにちこれこうじつ","毎日がかけがえのない良い日。今日という日を楽しもう。"],
  ["一期一会","いちごいちえ","この出会いは一度きり。目の前の人を大切にしよう。"],
  ["喫茶去","きっさこ","まあ、お茶でも飲んでいきなさい。ひと休みも大事だよ。"],
  ["行雲流水","こううんりゅうすい","雲や水のように、こだわりすぎず自然にいこう。"],
  ["和敬清寂","わけいせいじゃく","おだやかに、敬い合い、すっきりと、静かな心で。"],
  ["知足","ちそく","足るを知る。今あるものに「ありがとう」を。"],
  ["而今","にこん","大切なのは、今この瞬間。"],
  ["放下着","ほうげじゃく","持ちすぎた荷物は、思いきっておろしてしまおう。"],
  ["主人公","しゅじんこう","自分の毎日の主人公は、自分自身。"],
  ["平常心是道","びょうじょうしんこれどう","ふだんどおりの心こそが、いちばん大切な道。"],
  ["歩歩是道場","ほほこれどうじょう","毎日の一歩一歩が、そのまま修行の場。"],
  ["無事是貴人","ぶじこれきにん","何ごともない、おだやかな日こそ尊い。"],
  ["雲収山岳青","くもおさまりてさんがくあおし","雲が晴れれば山が青く見える。悩みが晴れれば道も見える。"],
  ["柳緑花紅","やなぎはみどりはなはくれない","柳は緑、花は紅。みんな、そのままでいい。"],
  ["莞爾","かんじ","にっこり笑おう。笑顔が福を呼ぶよ。"]];
// ラッキーなジャンル（特定のお店ではなく、ジャンルで出す）
const LUCKY=[["飲食","おいしいもの運◎ おなかも心も満たされそう。"],["カフェ・バー","カフェ運◎ ほっとひと息つくと、いいことがありそう。"],["小売・ショップ","お買いもの運◎ すてきな物に出会えそう。"],["サービス","おまかせ運◎ だれかにお願いすると、うまくいきそう。"],["宿泊・観光","おでかけ運◎ ちょっと遠くへ足をのばしてみよう。"],["神社・お寺","ご縁運◎ 手を合わせると、心が整いそう。"],["治療院・ボディケア","いやし運◎ 体をほぐすと、運もほぐれそう。"],["美容・サロン","きれい運◎ 髪や爪を整えると、気分も上向きそう。"]];
const todayKey=()=>{const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
const rnd=n=>Math.floor(Math.random()*n);
function pickFortune(){let r=Math.random()*100;for(const f of FORTUNE){if((r-=f[1])<0)return f}return FORTUNE[3]}
function showFortune(o,fresh){
  const f=FORTUNE.find(x=>x[0]===o.f)||FORTUNE[3],z=ZEN[o.z]||ZEN[0],c=LUCKY.find(x=>x[0]===o.c)||LUCKY[0];
  const n=spots.filter(x=>x.cat===c[0]&&!stOn(x)).length;
  $("omR").innerHTML=`<p class="fk dela${fresh?" fkpop":""}">${esc(f[0])}</p><p class="fkS">${esc(f[2])}</p>
    <div class="zen"><small>BOくんのありがたいひとこと</small><b>${esc(z[0])}</b><span class="yomi">${esc(z[1])}</span><span>${esc(z[2])}</span></div>
    <div class="lucky"><small>今日のラッキーなジャンル</small><b><i style="background:${catSt(c[0])[0]}">${catSt(c[0])[1]}</i>${esc(c[0])}</b><span>${esc(c[1])}</span></div>`
    +(n?`<button type="button" class="btn alt" data-omcat="${esc(c[0])}">${esc(c[0])}のお店を見る（${n}か所）</button>`:"");
  $("omGo").textContent="また明日引けるよ";$("omGo").disabled=true;
}
function openOmikuji(){
  const o=lsGet("jpyc-omikuji");$("omR").innerHTML='<p class="say">1日1回、BOくんが今日の運勢と、ありがたいひとこと、ラッキーなジャンルを占うよ。</p>';
  $("omGo").textContent="おみくじを引く";$("omGo").disabled=false;$("omImg").classList.remove("shake");
  if(o&&o.d===todayKey()&&o.c)showFortune(o,false);
  $("omS").classList.add("open");
}
$("omB").onclick=openOmikuji;$("omX").onclick=()=>$("omS").classList.remove("open");
$("omGo").onclick=()=>{
  const o={d:todayKey(),f:pickFortune()[0],z:rnd(ZEN.length),c:LUCKY[rnd(LUCKY.length)][0]};lsSet("jpyc-omikuji",o);
  $("omGo").disabled=true;$("omImg").classList.add("shake");setTimeout(()=>{$("omImg").classList.remove("shake");showFortune(o,true)},matchMedia("(prefers-reduced-motion: reduce)").matches?0:900);
};
$("omS").addEventListener("click",e=>{if(e.target.id==="omS"){$("omS").classList.remove("open");return}const g=e.target.closest("[data-omcat]");if(g){$("omS").classList.remove("open");$("fc").value=g.dataset.omcat;$("fc").dispatchEvent(new Event("input"));if(matchMedia("(max-width:600px)").matches&&!document.querySelector(".side").classList.contains("open"))$("sideT").click()}});
// --- 画像づくり（記念証・おすすめカード）
let boImg=null;const loadBo=()=>boImg||(boImg=new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src="bo.webp?v=2"}));
// 漢字はDela Gothicにない字があるので、見出しの漢字まじりの行は Noto Sans JP の極太（900）で描く。使う文字を先に読み込んでおく
const fontReady=(txt="")=>Promise.all(["400 60px 'Dela Gothic One'","700 40px 'Noto Sans JP'","900 60px 'Noto Sans JP'"].map(f=>document.fonts?document.fonts.load(f,txt||"あ漢字ABC").catch(()=>{}):0));
const HEAVY="900 {S}px 'Noto Sans JP',sans-serif";
function wrapText(g,t,x,y,maxW,lh,maxL=3){let line="",n=0;for(const ch of [...t]){if(g.measureText(line+ch).width>maxW&&line){g.fillText(line,x,y);y+=lh;line="";if(++n>=maxL-1){}}line+=ch}if(line)g.fillText(line,x,y);return y+lh}
function signBg(g,W,H){g.fillStyle="#ffd60a";g.fillRect(0,0,W,H);g.strokeStyle="#000";g.lineWidth=16;g.strokeRect(24,24,W-48,H-48)}
function saveCanvas(c,name){c.toBlob(async b=>{if(!b)return;const f=new File([b],name,{type:"image/png"});
  if(navigator.canShare&&navigator.canShare({files:[f]})&&matchMedia("(pointer:coarse)").matches){try{await navigator.share({files:[f]});return}catch{}}
  const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)},"image/png")}
// はじめての記念証：アカウントごとに覚える。今もツカエタが残っているお店だけを使う（取り消したお店や、同じ端末の別の人の記録は使わない）
function firstBag(){const a=lsGet("jpyc-first2",{});return a&&typeof a==="object"&&!Array.isArray(a)?a:{}}
function setFirst(s){if(!me)return;const a=firstBag();if(a[me])return;a[me]={id:s.id,name:s.name,t:Date.now()};lsSet("jpyc-first2",a)}
function hasFirst(){return !!(me&&firstBag()[me])}
function myFirst(st){
  const ok=x=>x&&st.some(y=>y.id===x.id||(!x.id&&y.name===x.name));
  const mine=me&&firstBag()[me];if(ok(mine))return mine;
  const log=lsGet("jpyc-stamplog",[]).filter(x=>x.u===me&&st.some(y=>y.id===x.id)).sort((a,b)=>a.t-b.t)[0];
  if(log){const y=st.find(z=>z.id===log.id);return{id:y.id,name:y.name,t:log.t}}
  return st.length?{id:st[st.length-1].id,name:st[st.length-1].name,t:0}:null}
async function openCert(){
  const st=stampSpots();const f=myFirst(st);if(!f){say("まだスタンプがありません");return}
  $("ctS").classList.add("open");await fontReady("はじめての記念証「」"+f.name+"さんはあなたで、はじめてJPYCを使いました年月日BOくん認定ツカエルMAP0123456789");const c=$("ctC"),g=c.getContext("2d"),W=1080;signBg(g,W,W);
  g.textAlign="center";g.fillStyle="#e5173a";g.font="400 40px 'Dela Gothic One',sans-serif";g.fillText("ここ！JPYCツカエル！",W/2,120);
  g.fillStyle="#000";g.font=HEAVY.replace("{S}",76);g.fillText("はじめての記念証",W/2,220);
  try{const i=await loadBo();g.drawImage(i,W/2-220,262,440,440)}catch{}
  g.font="700 44px 'Noto Sans JP',sans-serif";g.fillText((profile.name?profile.name+" さんは":"あなたは"),W/2,770);
  g.font=HEAVY.replace("{S}",54);wrapText(g,"「"+f.name+"」",W/2,850,900,66,2);
  g.font="700 40px 'Noto Sans JP',sans-serif";g.fillText("で、はじめてJPYCを使いました",W/2,950);
  g.font="700 30px 'Noto Sans JP',sans-serif";g.fillText((f.t?new Date(f.t).toLocaleDateString("ja-JP",{year:"numeric",month:"long",day:"numeric"})+"　":"")+"BOくん認定 ／ JPYCツカエルMAP",W/2,1020);
  $("ctTw").href="https://x.com/intent/post?text="+encodeURIComponent(`「${f.name}」で、はじめてJPYCを使いました！BOくんの記念証をもらったよ\n#JPYC #JPYCツカエルMAP`)+"&url="+encodeURIComponent(SITE_URL);
}
$("stCert").onclick=()=>{closeStamps();openCert()};$("ctX").onclick=()=>$("ctS").classList.remove("open");$("ctSv").onclick=()=>saveCanvas($("ctC"),"jpyc-kinensho.png");
$("ctS").addEventListener("click",e=>{if(e.target.id==="ctS")$("ctS").classList.remove("open")});
// --- お店にJPYCをおすすめ
const INV_URL=SITE_URL+"shop";
const ivText=n=>`${n?n+"さま\n\n":""}いつも利用させていただいています。
こちらのお店で、日本円のステーブルコイン「JPYC」で払えるようになったら、とてもうれしいです。

受け取るだけなら、無料のウォレットを用意すれば始められます。
JPYCが使えるお店の地図「JPYCツカエルMAP」にも、無料で載せられます。
店主の方向けのかんたん案内：${INV_URL}

※ 本サービス（コンテンツ・作品等）はJPYC株式会社による公式コンテンツではありません。
※ 「JPYC」はJPYC株式会社の提供するステーブルコインです。
※ JPYC及びJPYCロゴは、JPYC株式会社の登録商標です。`;
async function drawInvite(){
  await fontReady("お店の方へさまJPYCで払えたらうれしいです！日本円のステーブルコイン「」は、無料のウォレットがあれば受け取れます。下のQRから、かんたん案内が見られます。ツカエルMAP（非公式のコミュニティマップ）※ 本サービス（コンテンツ・作品等）はJPYC株式会社による公式コンテンツではありません。※ 「JPYC」はJPYC株式会社の提供するステーブルコインです。※ JPYC及びJPYCロゴは、JPYC株式会社の登録商標です。"+$("ivN").value);const c=$("ivC"),g=c.getContext("2d"),W=1080,H=1350,n=$("ivN").value.trim();signBg(g,W,H);
  g.textAlign="center";g.fillStyle="#e5173a";g.font="400 44px 'Dela Gothic One',sans-serif";g.fillText("ここ！JPYCツカエル？",W/2,130);
  g.fillStyle="#000";g.font=HEAVY.replace("{S}",66);g.fillText(n?n+"さま":"お店の方へ",W/2,240);
  g.font=HEAVY.replace("{S}",62);g.fillText("JPYCで払えたら",W/2,350);g.fillText("うれしいです！",W/2,425);
  g.font="700 36px 'Noto Sans JP',sans-serif";["日本円のステーブルコイン「JPYC」は、","無料のウォレットがあれば受け取れます。","下のQRから、かんたん案内が見られます。"].forEach((t,i)=>g.fillText(t,W/2,520+i*54));
  try{const q=await loadQR();const qr=q(0,"M");qr.addData(INV_URL);qr.make();const im=new Image();await new Promise(r=>{im.onload=r;im.onerror=r;im.src=qr.createDataURL(10,2)});
    g.fillStyle="#fff";g.fillRect(W/2-200,700,400,400);g.imageSmoothingEnabled=false;g.drawImage(im,W/2-190,710,380,380);g.imageSmoothingEnabled=true}catch{}
  try{const i=await loadBo();g.drawImage(i,830,1010,200,200)}catch{}
  g.fillStyle="#000";g.font="700 32px 'Noto Sans JP',sans-serif";g.fillText(INV_URL.replace(/^https:\/\//,""),W/2,1160);
  g.font="700 26px 'Noto Sans JP',sans-serif";g.fillText("JPYCツカエルMAP",W/2,1212);
  g.fillStyle="#3a3000";g.font="500 19px 'Noto Sans JP',sans-serif";["※ 本サービス（コンテンツ・作品等）はJPYC株式会社による公式コンテンツではありません。", "※ 「JPYC」はJPYC株式会社の提供するステーブルコインです。", "※ JPYC及びJPYCロゴは、JPYC株式会社の登録商標です。"].forEach((t,i)=>g.fillText(t,W/2,1250+i*28));
}
function openInvite(){$("ivT").value=ivText($("ivN").value.trim());$("ivS").classList.add("open");drawInvite()}
document.addEventListener("click",e=>{if(e.target.closest("[data-invite]")){closeStamps();openInvite()}});
$("ivN").addEventListener("input",()=>{$("ivT").value=ivText($("ivN").value.trim());clearTimeout(drawInvite._t);drawInvite._t=setTimeout(drawInvite,300)});
$("ivX").onclick=()=>$("ivS").classList.remove("open");$("ivS").addEventListener("click",e=>{if(e.target.id==="ivS")$("ivS").classList.remove("open")});
$("ivCp").onclick=async()=>{try{await navigator.clipboard.writeText($("ivT").value);say("文面をコピーしました")}catch{$("ivT").select();say("文面を選びました。コピーしてください")}};
$("ivSv").onclick=()=>saveCanvas($("ivC"),"jpyc-osusume.png");
$("stpB").onclick=openStamps;$("stX").onclick=closeStamps;$("stS").addEventListener("click",e=>{if(e.target.id==="stS"){closeStamps();return}const g=e.target.closest("[data-stg]");if(g){const x=spots.find(y=>y.id===g.dataset.stg);if(x){closeStamps();focusSpot(x)}else if((onlineList||[]).some(o=>o.id===g.dataset.stg)){closeStamps();goRec("o:"+g.dataset.stg)}}});
$("okStB").onclick=()=>{const f=$("okStB").dataset.first;closeOk();f?openCert():openStamps()};
// 「ツカエタ」のあとに一言（お店の掲示板に残ります）
let okSpot=null;
function openOkNote(s){okSpot=s;$("okShare").href=tsukaetaShareUrl(s);const n=stampSpots(s).length;$("okStN").textContent="（全部で"+n+"個）";
  const first=n===1&&!hasFirst();if(first)setFirst(s);
  {const op=sbtOpenTiers(s);$("okSbt").hidden=!op.length;if(op.length)$("okSbtT").textContent=`🎁 ${op.map(t=>t[1]).join("・")}の記念SBTを申請できます！`}
  $("okStB").textContent=first?"はじめての記念証をもらう":"スタンプ帳を見る";$("okStB").dataset.first=first?"1":"";$("okN").textContent=s.name;$("okT").value="";$("okPh").value="";$("okS").classList.add("open");setTimeout(()=>$("okT").focus(),50)}
const closeOk=()=>{$("okS").classList.remove("open");okSpot=null};
$("okSbtB").onclick=()=>{const s=okSpot;closeOk();openSbtForm(s)};
$("okX").onclick=closeOk;$("okS").addEventListener("click",e=>{if(e.target.id==="okS")closeOk()});
$("okQ").addEventListener("click",e=>{const b=e.target.closest("[data-q]");if(!b)return;const t=$("okT");t.value=(t.value?t.value+" ":"")+b.dataset.q;t.focus()});
$("okF").addEventListener("submit",async e=>{
  e.preventDefault();const s=okSpot;if(!s)return;if(!F||!DB){closeOk();say("お試し表示なので、ひとことは保存していません",4000);return}const t=[...$("okT").value.trim()].slice(0,200).join("");if(!t){closeOk();return}
  const ph=$("okPh").value.trim();if(ph&&!PHOTO_RE.test(ph)){say("写真はXかInstagramの投稿URL（https://〜）を入れてください",4000);return}
  if(!profile.name){closeOk();say("表示名を決めてください");editProfile();return}
  const btn=$("okF").querySelector("[type=submit]");btn.disabled=true;
  try{const batch=F.writeBatch(DB);
    batch.set(F.doc(F.collection(DB,"spots",s.id,"comments")),{by:me,name:profile.name,shop:profile.shop||"",xh:profile.xh||"",xid:profile.xid||"",wa:profile.wa||"",text:"✅ ツカエタ："+t,at:F.serverTimestamp()});
    batch.set(F.doc(F.collection(DB,"okfeed")),{by:me,name:profile.name,spot:s.id,spotName:s.name,pref:+s.pref||0,text:t,photo:ph,at:F.serverTimestamp()});
    batch.set(F.doc(DB,"users",me),{last:F.serverTimestamp()},{merge:true});
    await batch.commit();closeOk();say("ありがとうございます！お店の掲示板と「みんなの使えた報告」に残しました",4500)}
  catch(err){console.error(err);say(err.code==="permission-denied"?"送れませんでした（連続投稿は3秒あけてください）":"送れませんでした")}
  finally{btn.disabled=false}
});
// ---- 口コミ：お店の採点ではなく「JPYCで払った体験」をタグとひとことで残す。平均点は出さない
function rvCounts(list){const c={};for(const r of list)for(const t of r.tags||[])if(RV[t])c[t]=(c[t]||0)+1;return RV_TAGS.map(t=>t[0]).filter(k=>c[k]).sort((a,b)=>c[b]-c[a]).map(k=>[k,c[k]])}
const rvChip=(k,n)=>`<span>${RV[k][1]} ${esc(RV[k][2])}${n?`<b>${n}</b>`:""}</span>`;
function rvLine(id){
  const list=rvCache.get(id);if(!list)return"";
  const top=rvCounts(list).slice(0,3);
  return (top.length?`<div class="rvc">${top.map(([k,n])=>rvChip(k,n)).join("")}</div>`:"")+
    `<div class="row"><button class="rvo" data-rvo="${esc(id)}">${list.length?`💬 口コミを見る <span translate="no">(${list.length})</span>`:"💬 口コミを書く"}</button></div>`}
async function loadReviews(id){
  if(DEMO){if(!rvCache.has(id))rvCache.set(id,id==="d1"?[
    {id:"u1",by:"u1",name:"みかん",tags:["smooth","staff","again"],text:"レジでQRを出してもらって1分で完了。",at:Date.now()-2*864e5,reply:"ありがとうございます！またお待ちしています。",replyAt:Date.now()-864e5},
    {id:"u2",by:"u2",name:"たろう",tags:["smooth","asked"],text:"はじめてでしたが、払い方を丁寧に教えてもらえました。",at:Date.now()-5*864e5},
    {id:"u3",by:"u3",name:"はなこ",tags:["qr","again"],text:"",at:Date.now()-9*864e5}]:[]);return rvCache.get(id)}
  if(!F||!DB||rvOff)return null;
  try{const q=await F.getDocs(F.query(F.collection(DB,"spots",id,"reviews"),F.limit(100)));
    const list=q.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>rvMs(b.at)-rvMs(a.at));rvCache.set(id,list);return list}
  catch(e){if(e.code==="permission-denied"){rvOff=true;document.querySelectorAll("[data-rvl]").forEach(x=>x.remove())}return null}}
async function fillRvLine(el){const id=el.dataset.rvl;await loadReviews(id);if(rvOff)return;el.innerHTML=rvLine(id);try{map._popup&&map._popup._updateLayout()}catch{}}
map.on("popupopen",e=>{const el=e.popup.getElement().querySelector("[data-rvl]");if(el)fillRvLine(el)});
function rvMine(){return me&&rvSpot?(rvCache.get(rvSpot.id)||[]).find(r=>r.id===me):null}
function renderReviews(){
  const s=rvSpot;if(!s)return;const list=rvCache.get(s.id)||[];const owner=me&&s.by===me;
  $("rvN").textContent=s.name;
  $("rvSum").innerHTML=rvCounts(list).map(([k,n])=>rvChip(k,n)).join("");
  $("rvL").innerHTML=list.length?list.map(r=>{const mine=r.id===me;return `<li data-rid="${esc(r.id)}">
    <div class="who"><b translate="no">${esc(r.name||"")}</b><span>${esc(ymd(rvMs(r.at)).replace(/-/g,"/"))}</span></div>
    ${(r.tags||[]).length?`<div class="rvc">${r.tags.filter(k=>RV[k]).map(k=>rvChip(k)).join("")}</div>`:""}
    ${r.text?`<p class="tx" translate="no">${esc(r.text)}</p>`:""}
    ${r.reply?`<div class="rvRe"><b>お店より</b><span translate="no">${esc(r.reply)}</span></div>`:""}
    <div class="rvAct">${owner&&!mine?`<button type="button" data-rvre="${esc(r.id)}">${r.reply?"返信を直す":"返信する"}</button>`:""}${mine?`<button type="button" data-rved>直す</button>`:""}${admin&&!mine?`<button type="button" data-rvad="${esc(r.id)}">削除（運営）</button>`:""}${!mine?`<button type="button" class="rvRp" data-rvrp="${esc(r.id)}">🚩 通報</button>`:""}</div>
  </li>`}).join(""):`<li class="rvNo">まだ口コミはありません。</li>`;
  // 書くところ：書ける人だけにフォームを出す
  const ok=(s.ok||[]).includes(me)||(s.ng||[]).includes(me);let why="";
  if(!me)why="口コミを書くには、ログインしてください。";
  else if(owner)why="ご自分のお店には口コミを書けません。届いた口コミに返信できます。";
  else if(!ok)why="このお店で「ツカエタ」か「ツカエナカッタ」を押すと、口コミを書けます（実際に行った人の声だけにするため）。";
  $("rvWNo").textContent=why;$("rvWNo").hidden=!why;$("rvF").hidden=!!why;
  const m=rvMine();$("rvWH").textContent=m?"自分の口コミを直す":"口コミを書く";$("rvGo").textContent=m?"直して保存":"口コミを残す";$("rvDel").hidden=!m;
}
function rvFillForm(){const m=rvMine();const sel=new Set(m?.tags||[]);
  $("rvT").innerHTML=RV_TAGS.map(([k,e,l])=>`<button type="button" data-rvt="${k}" aria-pressed="${sel.has(k)}">${e} ${esc(l)}</button>`).join("");$("rvTx").value=m?.text||""}
async function openReviews(s){rvSpot=s;map.closePopup();$("rvL").innerHTML='<li class="rvNo">読み込み中…</li>';$("rvSum").innerHTML="";renderReviews();rvFillForm();$("rvS").classList.add("open");
  await loadReviews(s.id);if(rvSpot!==s)return;if(rvOff){$("rvS").classList.remove("open");say("口コミはまだ準備中です");return}renderReviews();rvFillForm()}
const closeRv=()=>{$("rvS").classList.remove("open");rvSpot=null};
$("rvX").onclick=closeRv;$("rvS").addEventListener("click",e=>{if(e.target.id==="rvS")closeRv()});
$("rvT").addEventListener("click",e=>{const b=e.target.closest("[data-rvt]");if(!b)return;const on=b.getAttribute("aria-pressed")==="true";
  if(!on&&$("rvT").querySelectorAll('[aria-pressed="true"]').length>=4){say("タグは4つまでです");return}b.setAttribute("aria-pressed",String(!on))});
async function rvBatch(fn){const batch=F.writeBatch(DB);fn(batch);batch.set(F.doc(DB,"users",me),{last:F.serverTimestamp()},{merge:true});await batch.commit()}
$("rvF").addEventListener("submit",async e=>{
  e.preventDefault();const s=rvSpot;if(!s||!needLogin())return;
  const tags=[...$("rvT").querySelectorAll('[aria-pressed="true"]')].map(b=>b.dataset.rvt).slice(0,4);const text=[...$("rvTx").value.trim()].slice(0,200).join("");
  if(!tags.length&&!text){say("タグを選ぶか、ひとことを書いてください");return}
  if(!profile.name){closeRv();say("表示名を決めてください");editProfile();return}
  const m=rvMine();const body={name:profile.name,tags,text,at:Date.now()};
  if(DEMO){const list=rvCache.get(s.id)||[];const r={...(m||{}),id:me||"me",by:me||"me",...body};rvCache.set(s.id,[r,...list.filter(x=>x.id!==r.id)]);renderReviews();rvFillForm();say("口コミを残しました（見本なので保存はされません）");return}
  $("rvGo").disabled=true;
  try{const ref=F.doc(DB,"spots",s.id,"reviews",me);
    await rvBatch(b=>m?b.update(ref,{...body,at:F.serverTimestamp()}):b.set(ref,{by:me,...body,at:F.serverTimestamp()}));
    await loadReviews(s.id);renderReviews();rvFillForm();say(m?"口コミを直しました":"口コミを残しました。ありがとうございます！",4000)}
  catch(err){console.error(err);say(err.code==="permission-denied"?"送れませんでした（連続で送るときは3秒あけてください）":"送れませんでした")}
  finally{$("rvGo").disabled=false}});
$("rvDel").onclick=async()=>{const s=rvSpot;if(!s||!confirm("自分の口コミを消しますか？"))return;
  if(DEMO){rvCache.set(s.id,(rvCache.get(s.id)||[]).filter(r=>r.id!==(me||"me")));renderReviews();rvFillForm();return}
  try{await F.deleteDoc(F.doc(DB,"spots",s.id,"reviews",me));await loadReviews(s.id);renderReviews();rvFillForm();say("消しました")}catch{say("消せませんでした")}};
$("rvL").addEventListener("click",async e=>{const s=rvSpot;if(!s)return;
  if(e.target.closest("[data-rved]")){$("rvW").scrollIntoView({behavior:"smooth",block:"start"});$("rvTx").focus();return}
  const ad=e.target.closest("[data-rvad]");if(ad){if(!confirm("この口コミを削除しますか？（運営）"))return;
    try{if(!DEMO)await F.deleteDoc(F.doc(DB,"spots",s.id,"reviews",ad.dataset.rvad));else rvCache.set(s.id,(rvCache.get(s.id)||[]).filter(r=>r.id!==ad.dataset.rvad));if(!DEMO)await loadReviews(s.id);renderReviews();say("削除しました")}catch{say("削除できませんでした")}return}
  const rp=e.target.closest("[data-rvrp]");if(rp){if(!needLogin())return;const li=rp.closest("li");if(li.querySelector(".rvRpF"))return;
    const f=document.createElement("form");f.className="rvRF rvRpF";
    f.innerHTML=`<label class="fld"><span>どんな問題ですか</span><select>${RV_RP.map(x=>`<option>${esc(x)}</option>`).join("")}</select></label><textarea maxlength="160" rows="2" placeholder="くわしく（任意）"></textarea><p class="hint small">運営だけが読みます。書いた人やお店には知らされません。</p><div class="acts"><button type="button" class="btn alt" data-rvrpc>やめる</button><button type="submit" class="btn hot">通報する</button></div>`;
    li.appendChild(f);f.querySelector("[data-rvrpc]").onclick=()=>f.remove();
    f.onsubmit=async ev=>{ev.preventDefault();const note=(f.querySelector("select").value+"："+f.querySelector("textarea").value.trim()).slice(0,200);
      if(DEMO){f.remove();say("見本なので送信はしていません。本番では運営に届きます",4000);return}
      try{await F.setDoc(F.doc(DB,"reports",s.id+"__"+me+"__r__"+rp.dataset.rvrp),{spot:s.id,spotName:[...s.name].slice(0,60).join(""),review:rp.dataset.rvrp,reason:"review",note,by:me,byName:idLabel(profile).slice(0,40),at:F.serverTimestamp()});
        f.remove();say("通報しました。運営が確かめます",4000)}
      catch(err){console.error(err);say(err.code==="permission-denied"?"この口コミはすでに通報しています":"通報できませんでした",4000)}};return}
  const re=e.target.closest("[data-rvre]");if(re){const li=re.closest("li");if(li.querySelector(".rvRF"))return;const r=(rvCache.get(s.id)||[]).find(x=>x.id===re.dataset.rvre);
    const f=document.createElement("form");f.className="rvRF";f.innerHTML=`<textarea maxlength="200" rows="2" placeholder="例：ありがとうございます！またお待ちしています"></textarea><div class="acts"><button type="button" class="btn alt" data-rvrc>やめる</button><button type="submit" class="btn hot">返信する</button></div>`;
    f.querySelector("textarea").value=r?.reply||"";li.appendChild(f);f.querySelector("textarea").focus();
    f.querySelector("[data-rvrc]").onclick=()=>f.remove();
    f.onsubmit=async ev=>{ev.preventDefault();const t=[...f.querySelector("textarea").value.trim()].slice(0,200).join("");
      if(DEMO){if(r){r.reply=t;r.replyAt=Date.now()}renderReviews();return}
      try{await rvBatch(b=>b.update(F.doc(DB,"spots",s.id,"reviews",re.dataset.rvre),{reply:t,replyAt:F.serverTimestamp()}));await loadReviews(s.id);renderReviews();say(t?"返信しました":"返信を消しました")}
      catch(err){console.error(err);say("返信できませんでした")}};return}});
async function remove(id){try{await store.del(id);say("削除しました")}catch{say("削除できませんでした")}}

// ---- 保存先：Firebase（共有）または このブラウザ
let store,F=null,DB=null,owners=new Map();
const localStore=()=>{
  const load=()=>{try{return JSON.parse(localStorage.getItem("jpyc-spots")||"[]")}catch{return[]}};
  const put=a=>{try{localStorage.setItem("jpyc-spots",JSON.stringify(a))}catch{}spots=a;render()};
  me="local";spotsLoaded=true;spots=load();render();
  $("mode").textContent="お試しモード：投稿はこのブラウザにだけ保存されます。";
  return{
    add:async b=>{const id="l"+Date.now();put([...spots,{...b,id}]);return{id}},
    update:async(id,b)=>put(spots.map(s=>s.id===id?{...s,...b}:s)),
    vote:async(id,ok,ng)=>put(spots.map(s=>s.id===id?{...s,ok,ng}:s)),
    del:async id=>put(spots.filter(s=>s.id!==id)),
  };
};
async function fireStore(cfg){
  const base=`https://www.gstatic.com/firebasejs/${FB_VER}/`;
  const [{initializeApp},AU,F]=await Promise.all([import(base+"firebase-app.js"),import(base+"firebase-auth.js"),import(base+"firebase-firestore.js")]);
  const app=initializeApp(cfg),auth=AU.getAuth(app),db=(()=>{try{return F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})})}catch(e){console.warn(e);return F.getFirestore(app)}})(),col=F.collection(db,"spots");fb=true;window.__F=F;DB=db;
  window.__A={AU,auth};
  // 店主：看板を立てた人が「私の店」にその看板を選んでいるときだけ「店主にメッセージ」を出す
  F.onSnapshot(F.query(F.collection(db,"users"),F.where("shopId","!=","")),snap=>{owners=new Map(snap.docs.map(d=>[d.id,d.data().shopId]));render()},e=>console.error(e));
  // 一覧の読み方：ログインしていない人は、エッジで15分使い回す一覧（/api/catalog）を読む。
  // ログインした人（投票・登録・編集をする人）だけ、Firestore を直接リアルタイムで読む。
  // 地図を開くたびに全件を読むと、無料枠（1日5万回）をすぐ使い切るため。
  const applyOnline=list=>{onlineList=list.map(o=>fixGenre(o)).filter(o=>typeof o.name==="string"&&/^https:\/\//.test(o.url||""));renderNet();netHash()};
  const applySpots=(list,fromCache)=>{rawSpots=list.filter(s=>isFinite(s.lat)&&isFinite(s.lng)&&s.name);spotsLoaded=true;spots=visSpots();render();if(!fromCache)saveCache();openFromHash();if(me)startWatch()};
  const unTs=v=>Array.isArray(v)?v.map(unTs):v&&typeof v==="object"?("__ts" in v&&Object.keys(v).length===1?v.__ts:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,unTs(x)]))):v;
  let live=false,edgeT=0;
  const fromEdge=async()=>{if(live)return true;
    try{const r=await fetch("/api/catalog",{cache:"no-cache"});if(!r.ok)return false;const j=await r.json();if(!j||!j.ok||!Array.isArray(j.spots)||live)return !!live;
      edgeT=Date.now();gotAuthoritative=true;if(cacheT){cacheT=0;modeText()}applyOnline(unTs(j.online||[]));applySpots(unTs(j.spots),false);return true}catch(e){console.error(e);return false}};
  startLive=()=>{if(live)return;live=true;
  F.onSnapshot(F.collection(db,"online"),snap=>{applyOnline(snap.docs.map(d=>({...d.data({serverTimestamps:"estimate"}),id:d.id})))},e=>console.error(e));
  F.onSnapshot(col,snap=>{
    const fromCache=!!(snap.metadata&&snap.metadata.fromCache);
    if(fromCache&&cacheT)return;
    if(!fromCache){gotAuthoritative=true;if(cacheT){cacheT=0;modeText()}}
    applySpots(snap.docs.map(d=>({...d.data(),id:d.id})),fromCache)
  },err=>{console.error(err);countTimedOut=true;if(spotsLoaded)render();$("mode").textContent="共有データを読み込めませんでした。"});
  };
  // まずエッジの一覧。読めなければ、これまでどおり Firestore を直接読む
  fromEdge().then(ok=>{if(!ok)startLive()});
  // ログインしていない人の一覧は、見ている間15分ごとに新しくする
  setInterval(()=>{if(!live&&!document.hidden&&Date.now()-edgeT>15*60000)fromEdge()},60000);
  return{
    add:b=>F.addDoc(col,b),
    update:(id,b)=>F.updateDoc(F.doc(db,"spots",id),b),
    vote:(id,ok,ng,stamp)=>F.updateDoc(F.doc(db,"spots",id),stamp?{ok,ng,okAt:F.serverTimestamp()}:{ok,ng}),
    del:id=>F.deleteDoc(F.doc(db,"spots",id)),
  };
}
const DEMO=new URLSearchParams(location.search).has("demo");
const demoStore=()=>{
  // 紹介動画・説明用の見本データ（架空のお店。保存はされません）
  const t=Date.now(),A="0x1234567890abcdef1234567890abcdef12345678";
  spots=[
    {id:"d1",name:"サンプル珈琲店",addr:"東京都渋谷区神南一丁目",cat:"カフェ・バー",how:"店頭でQR・アドレス提示",wallets:["HashPort Wallet","MetaMask"],tags:"渋谷駅 コーヒー",okAt:Date.now()-3*86400000,note:"レジでQRを見せてください。",url:"",lat:35.6655,lng:139.6995,pref:13,by:"demo-a",at:t-86400000,ok:["a","b","c","d","e"],ng:[],wa:A,pay:A,payNet:["Polygon","Kaia"]},
    {id:"d2",name:"デモベーカリー",addr:"東京都渋谷区宇田川町",cat:"飲食",how:"店頭でQR・アドレス提示",note:"",url:"",lat:35.6620,lng:139.6975,pref:13,by:"demo-b",at:t-2*86400000,ok:["a","b","c"],ng:[],ov:1},
    {id:"d3",name:"見本ラーメン",addr:"東京都渋谷区道玄坂二丁目",cat:"飲食",how:"店頭でQR・アドレス提示",note:"",url:"",lat:35.6585,lng:139.6970,pref:13,by:"demo-c",at:t-3*86400000,ck:t-5*86400000,ok:["a","b"],ng:[]},
    {id:"d4",name:"サンプル雑貨店",addr:"東京都渋谷区神宮前六丁目",cat:"小売・ショップ",how:"店頭でQR・アドレス提示",note:"",url:"",lat:35.6680,lng:139.7040,pref:13,by:"demo-d",at:t-4*86400000,okAt:t-80*86400000,ok:["a"],ng:[]},
    {id:"d5",name:"デモ古着屋",addr:"東京都渋谷区神宮前四丁目",cat:"小売・ショップ",how:"店頭でQR・アドレス提示",note:"",url:"",lat:35.6700,lng:139.7075,pref:13,by:"demo-e",at:t-5*86400000,ok:["a","b"],ng:[]},
    {id:"d6",name:"見本キッチンカー",addr:"東京都渋谷区神南二丁目",cat:"飲食",how:"店頭でQR・アドレス提示",note:"",url:"",lat:35.6635,lng:139.6955,pref:13,by:"demo-f",at:t-86400000,ok:["a","b","c"],ng:[],mobile:true,liveUntil:t+3*3600000,plan:"毎週日曜 代々木公園前 11〜16時",sched:[{d:ymd(t-3600000),s:(h=>String(h.getHours()).padStart(2,"0")+":00")(new Date(t-3600000)),e:(h=>String(h.getHours()).padStart(2,"0")+":00")(new Date(t+3*3600000)),p:"代々木公園 けやき並木",lat:35.6694,lng:139.6981},{d:ymd(t+2*86400000),s:"11:30",e:"14:00",p:"渋谷区役所前",lat:35.6618,lng:139.6982}]},
    {id:"d7",name:"サンプル居酒屋",addr:"大阪府大阪市北区梅田",cat:"飲食",how:"店頭でQR・アドレス提示",note:"",url:"",lat:34.7025,lng:135.4959,pref:27,by:"demo-g",at:t,ok:["a"],ng:[]},
    {id:"d8",name:"デモ書店",addr:"福岡県福岡市中央区天神",cat:"小売・ショップ",how:"ECサイト決済",note:"",url:"",lat:33.5904,lng:130.4017,pref:40,by:"demo-h",at:t,ok:[],ng:[]},
    {id:"d9",name:"見本カフェ",addr:"北海道札幌市中央区",cat:"カフェ・バー",how:"店頭でQR・アドレス提示",note:"",url:"",lat:43.0618,lng:141.3545,pref:1,by:"demo-i",at:t,ok:["a"],ng:[]},
    {id:"d11",name:"見本神社（架空）",addr:"京都府京都市東山区",cat:"神社・お寺",how:"店頭でQR・アドレス提示",note:"お賽銭・御朱印にJPYCが使えます（社務所でQRを提示）。",url:"",lat:34.9967,lng:135.7800,pref:26,by:"demo-k",at:Date.now(),ok:[],ng:[]},
    {id:"d10",name:"サンプル民宿",addr:"沖縄県那覇市",cat:"宿泊・観光",how:"請求書・送金",note:"",url:"",lat:26.2124,lng:127.6792,pref:47,by:"demo-j",at:t,ok:[],ng:[]},
  ];
  me="demo";spotsLoaded=true;
  // 画面の確認用：?demo&owner で「ログインした店主」、?demo&owner&admin で管理者としてお試し表示（保存はされません）
  // ?demo&stamps=5 で、見本の人が先頭からその軒数「ツカエタ」済み（記念SBTの表示確認用）
  const qp=new URLSearchParams(location.search);
  const sn=Math.min(spots.length,Math.max(0,parseInt(qp.get("stamps"),10)||0));
  if(sn)for(const s of spots.slice(0,sn))if(!(s.ok||[]).includes("demo"))s.ok=[...(s.ok||[]),"demo"];
  if(qp.has("owner")){
    Object.assign(spots[0],{by:"demo",pay:A,payNet:["Polygon","Ethereum"],hours:"10:00-19:00",promo:"JPYC払いでドリンク1杯サービス",promoUntil:t+7*864e5});
    profile={name:"お試し店主",shopId:"d1",shop:"サンプル珈琲店",xh:"",xid:"",wa:A};owners.set("demo","d1");
    if(qp.has("admin")){admin=true;setTimeout(()=>{$("tRep").hidden=false;reports=[{id:"d1__u5__r__u2",spot:"d1",spotName:"サンプル珈琲店",review:"u2",reason:"review",note:"失礼・攻撃的な内容：テスト",byName:"見本ユーザー",at:Date.now()}];claims=[{id:"o1_u8",kind:"online",via:"dm",spot:"o1",spotName:"見本セレクトショップ（架空）",by:"u8",name:"ショップの人",code:"JPYC-MAP-ABC123",proof:"https://example.com/news",at:Date.now()},{id:"d2_u9",spot:"d2",spotName:"サンプル居酒屋",by:"u9",name:"居酒屋の店主",code:"JPYC-MAP-7Q3K2D",proof:"https://x.com/example/status/2",at:Date.now()}];tips=[{id:"t1",name:"見本カフェ（架空）",place:"東京都渋谷区神南1-1",note:"HashPort Walletで払えました",url:"",at:Date.now()}];sbtClaims=[{id:"bronze_0x1111111111111111111111111111111111111111",tier:"bronze",address:"0x1111111111111111111111111111111111111111",stamps:2,nick:"見本の申請者",xh:"",by:"u1",at:Date.now()-864e5,sent:false,quantity:1},{id:"silver_0x2222222222222222222222222222222222222222",tier:"silver",address:"0x2222222222222222222222222222222222222222",stamps:4,nick:"",xh:"sample",by:"u2",at:Date.now()-36e5,sent:false,quantity:1},{id:"gold_0x3333333333333333333333333333333333333333",tier:"gold",address:"0x3333333333333333333333333333333333333333",stamps:6,nick:"見本の旅人",xh:"",by:"u3",at:Date.now()-72e5,sent:false,quantity:1},{id:"bronze_0x4444444444444444444444444444444444444444",tier:"bronze",address:"0x4444444444444444444444444444444444444444",stamps:1,nick:"",xh:"",by:"u4",at:Date.now()-2*864e5,sent:true,quantity:1}];repBadge();adSeen=new Set();setTimeout(()=>{tips=[{id:"t2",name:"見本ベーカリー（架空）",place:"大阪府大阪市北区",note:"",url:"",at:Date.now()},{id:"t3",name:"見本記事サイト（架空）",place:"ネット",note:"有料記事をJPYCで買えます",url:"https://example.com/articles/",at:Date.now()},{id:"t4",name:"",place:"",note:"",url:"https://x.com/example/status/1",fetched:"[X] 見本カフェ（架空）：本日からJPYC使えます！ 渋谷店にて #JPYC",at:Date.now()},...tips];repBadge();adNotify("tip",tips)},2500)},500)}
    setTimeout(()=>{try{showProfile();authUI();render()}catch(e){console.error(e)}},0);
  }else $("addB").style.display="";
  render();
  $("mode").textContent="デモ表示：架空のお店の見本です（実際の登録ではありません）。";
  // お試しモードでも「ツカエタ」は画面の上では反映する（保存はしない）。スタンプ帳とミッションの表示を合わせるため
  return{add:async()=>{},update:async()=>{},vote:async(id,ok,ng,stamp)=>{const s=spots.find(x=>x.id===id);if(s){s.ok=ok;s.ng=ng;if(stamp)s.okAt=Date.now();render()}},del:async()=>{}};
};
if(DEMO){setTimeout(()=>{onlineList=[{id:"o1",name:"見本セレクトショップ（架空）",url:"https://example.com/",genre:"ファッション",note:"決済画面でJPYC（Polygon）を選べます。",payNet:["Polygon"],by:"demo",at:Date.now()-3*864e5,ok:["a","b"],ng:[],okAt:Date.now()-864e5},{id:"o2",name:"見本デジタル素材店（架空）",url:"https://example.org/",genre:"デジタル・ソフト",note:"",payNet:["Polygon","Kaia"],by:"u7",at:Date.now()-20*864e5,ok:["a"],ng:[]}];renderNet();netHash();store=demoStore();setTimeout(watchFeedLast,0);try{openFromHash()}catch{}window.__demo={map,nearOn:(lat,lng)=>{nearFrom={lat,lng};render()}}},0)}
else if(window.FIREBASE_CONFIG){
  // 前回のデータを先に出す（地下・電波が弱いときでも見られる）。件数は正式な一覧が来るまで出さない。
  remotePending=true;
  setTimeout(()=>{const c=loadCache();if(c&&!spots.length&&Array.isArray(c.spots)&&c.spots.length){cacheT=c.t||1;spotsLoaded=true;spots=c.spots;render();openFromHash();modeText()}},0);
  setTimeout(()=>{if(!gotAuthoritative){countTimedOut=true;if(spotsLoaded)render()}},4000);
  fireStore(window.FIREBASE_CONFIG).then(s=>{store=s;F=window.__F;AUTH=window.__A;startAuth();watchFeedLast()}).catch(e=>{console.error(e);countTimedOut=true;
    if(loadCache()){store=offStore();setTimeout(modeText,0);if(spotsLoaded)render()}else{store=localStore();$("mode").textContent="共有に接続できなかったため、このブラウザにだけ保存しています。"}})}
else store=localStore();

// ---- ネットで使える（地図とは別の一覧）
let onlineList=[],netMode=false,onEditing=null;
function countPool(){try{if(netMode)return onlineList||[]}catch{}return spots}
function countReadyNow(){return countIsReady({remotePending,authoritative:gotAuthoritative,offline:typeof navigator!=="undefined"&&navigator.onLine===false,timedOut:countTimedOut})}
function writeCount(n,unit){if(!$("cnt"))return;if(!spotsLoaded||!countReadyNow())$("cnt").innerHTML=`<span class="cntWait">読み込み中…</span>`;else $("cnt").innerHTML=`${n}<small>${unit}</small>`}
function paintCount(){
  const pool=countPool(),mapView=!netMode;
  if($("cnt"))writeCount(pool.length,mapView?"か所":"件");
  const el=$("sumM");if(!el)return;
  if(!countReadyNow()){el.hidden=true;el.textContent="";return}
  const d=new Date(Date.now()+9*36e5),m0=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1)-9*36e5;
  const n=pool.filter(x=>x&&x.at&&ms(x.at)>=m0).length;
  const show=n>0&&n<pool.length;
  el.hidden=!show;el.textContent=show?`今月 +${n}店`:"";
}
function sumText(){try{nwStrip()}catch{}try{paintCount()}catch{}try{$("mapN").textContent=""}catch{}const np=new Set(spots.map(s=>s.pref).filter(Boolean)).size;let nn=0;try{nn=onlineList.length}catch{}$("sumP").textContent=spots.length?(nn?`${np}都道府県＋ネット${nn}店でJPYCがツカエル！`:`${np}都道府県でJPYCがツカエル！`):(nn?`ネット${nn}店でJPYCがツカエル！`:"JPYCで払える場所を、みんなで地図に。")}
GENRES.forEach(g=>{$("ng").add(new Option(g,g));$("oG").add(new Option(g,g))});
function setNetMode(on){
  const was=netMode;
  netMode=!!on;document.body.classList.toggle("netMode",netMode);$("netBox").hidden=!netMode;
  const rb=document.querySelector("[data-reg]");if(rb)rb.textContent=netMode?"＋ ネットショップを登録する（無料）":"＋ お店を地図に登録する（無料）";
  $("tabMap").classList.toggle("on",!netMode);$("tabNet").classList.toggle("on",netMode);$("tabMap").setAttribute("aria-selected",String(!netMode));$("tabNet").setAttribute("aria-selected",String(netMode));
  if(netMode){renderNet();if(matchMedia("(max-width:600px)").matches)openList()}
  else if(was){try{map.invalidateSize()}catch{};try{freshUI()}catch{};try{paintCount()}catch{}}
}
$("tabMap").onclick=()=>{setNetMode(false);try{paintCount()}catch{}};$("tabNet").onclick=()=>setNetMode(true);
$("sumAdd").onclick=()=>{if(netMode)setNetMode(false);$("addB").onclick()};
$("netPane").addEventListener("click",e=>{
  if(e.target.closest("[data-npmap]")){setNetMode(false);setTimeout(()=>map.invalidateSize(),50);return}
  const g=e.target.closest("[data-npg]");if(g){$("ng").value=g.dataset.npg;renderNet();return}
  const d=e.target.closest("[data-npd]");if(d){{const o=onlineList.find(x=>x.id===d.dataset.npd);if(o)warmNet(o.url)}netOpen.add(d.dataset.npd);renderNet();setTimeout(()=>{const b=$("netList").querySelector(`[data-nx="${CSS.escape(d.dataset.npd)}"]`);if(b)b.closest("li").scrollIntoView({behavior:"smooth",block:"center"})},80)}});
$("nq").addEventListener("input",()=>{netShow=NET_PAGE;renderNet()});$("ng").addEventListener("input",()=>{netShow=NET_PAGE;renderNet()});
const hostOf=u=>{try{return new URL(u).hostname}catch{return""}};
// 20件ずつ表示。1件はコンパクトに（名前・ジャンル・ツカエタ数・開く）、タップでくわしく
const NET_PAGE=20;let netShow=NET_PAGE;const netOpen=new Set();
// ---- オーナー申請（Claim）：本当の店主が看板を引き継ぐ。確認の言葉を公式SNS・サイトに書いてもらい、運営が承認する
let clSpot=null,clKind="spot",clVia="url";
const clKey=id=>"jpyc-claim-"+id;
function clCode(id){let c=lsGet(clKey(id));if(!/^JPYC-MAP-[A-Z0-9]{6}$/.test(c||"")){const A="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",r=crypto.getRandomValues(new Uint8Array(6));c="JPYC-MAP-"+[...r].map(x=>A[x%A.length]).join("");lsSet(clKey(id),c)}return c}
async function openClaim(s,kind="spot"){
  if(!needLogin())return;clSpot=s;clKind=kind;map.closePopup();$("clN").textContent=s.name;$("clE").textContent="";$("clU").value="";
  $("clC").textContent=clCode(s.id);$("clBody").hidden=false;
  $("clEasy").hidden=!profile.xh;$("clMore").open=!profile.xh;clVia="url";$("clDm").checked=false;$("clDmW").hidden=!profile.xh;$("clDmH").hidden=true;$("clMore").hidden=false;$("clSt2").classList.remove("now");$("clG").classList.remove("pulse");$("clG").textContent="申請する";$("clDone").hidden=true;$("clG").hidden=false;
  $("clS").classList.add("open");
  if(DEMO||!F)return;
  try{const d=await F.getDoc(F.doc(DB,"claims",s.id+"_"+me));if(d.exists()&&clSpot===s){$("clBody").hidden=true;$("clG").hidden=true;$("clDone").hidden=false;
    $("clDone").textContent="申請は届いています。運営が確かめて承認すると、看板があなたのものになります。";}}catch{}}
document.addEventListener("click",e=>{const b=e.target.closest("[data-claim]");if(b){const s=spots.find(x=>x.id===b.dataset.claim);if(s)openClaim(s)}
  const n=e.target.closest("[data-nclaim]");if(n){const o=onlineList.find(x=>x.id===n.dataset.nclaim);if(o)openClaim(o,"online")}
  const iv=e.target.closest("[data-clinv],[data-nclinv]");if(iv){const net=!!iv.dataset.nclinv,o=net?onlineList.find(x=>x.id===iv.dataset.nclinv):spots.find(x=>x.id===iv.dataset.clinv);if(o)copyClaimInvite(o,net)}});
// 案内リンク（/#claim-ID・/#nclaim-ID）から来た店主さん：すぐオーナー申請の画面を開く。
// ログインがまだなら、ログインのあとで開けるように覚えておく
function claimFromLink(o,kind){if(me&&o.by===me)return;if(!me&&fb){try{sessionStorage.setItem("jpyc-pclaim",kind+":"+o.id)}catch{}}openClaim(o,kind)}
function pendingClaim(){let v;try{v=sessionStorage.getItem("jpyc-pclaim")}catch{}if(!v||!me)return;try{sessionStorage.removeItem("jpyc-pclaim")}catch{}
  const [k,id]=v.split(":");const o=k==="online"?onlineList.find(x=>x.id===id):spots.find(x=>x.id===id);if(o&&o.by!==me)setTimeout(()=>openClaim(o,k),600)}
async function copyClaimInvite(o,net){
  const link="https://jpyc-map.pages.dev/#"+(net?"nclaim-":"claim-")+encodeURIComponent(o.id);
  const t=`「${o.name}」様\n\nJPYCツカエルMAPに、JPYCが使えるお店として掲載されています。\nオーナー申請をすると、お店の情報の編集や口コミへの返信が無料でできるようになります。\n\n【申請のしかた（1分）】\n① 下のリンクを開く（オーナー申請の画面が開きます）\n② Xでログイン\n③「𝕏 ポストする」→ 戻って「申請する」\n\n${link}`;
  try{await navigator.clipboard.writeText(t);say("お店の方への案内をコピーしました。DMなどで送ってください")}catch{prompt("お店の方への案内（コピーしてください）",t)}}
$("clX").onclick=()=>$("clS").classList.remove("open");$("clS").addEventListener("click",e=>{if(e.target.id==="clS")$("clS").classList.remove("open")});
$("clXp").onclick=()=>{const s=clSpot;if(!s)return;
  const link=clKind==="online"?"https://jpyc-map.pages.dev/#net-"+encodeURIComponent(s.id):"https://jpyc-map.pages.dev/s/"+encodeURIComponent(s.id);
  const t="JPYCツカエルMAPのオーナー確認です "+$("clC").textContent+"\n#JPYC #JPYCツカエルMAP\n"+link;
  window.open("https://x.com/intent/post?text="+encodeURIComponent(t),"_blank","noopener");
  if(profile.xh&&!$("clU").value.trim())$("clU").value="https://x.com/"+profile.xh;clVia="post";
  $("clE").textContent="";$("clSt2").classList.add("now");$("clG").textContent="投稿できたら申請する";
  $("clG").classList.remove("pulse");void $("clG").offsetWidth;$("clG").classList.add("pulse");say("投稿できたら「申請する」を押してください")};
$("clDm").onchange=()=>{const on=$("clDm").checked;$("clEasy").hidden=on||!profile.xh;$("clMore").hidden=on;$("clDmH").hidden=!on;$("clE").textContent=""};
$("clCp").onclick=async()=>{try{await navigator.clipboard.writeText($("clC").textContent);say("確認の言葉をコピーしました")}catch{prompt("確認の言葉（コピーしてください）",$("clC").textContent)}};
$("clF").addEventListener("submit",async e=>{e.preventDefault();const s=clSpot;if(!s||!needLogin())return;
  const dm=$("clDm").checked&&!!profile.xh;if(dm){$("clU").value="https://x.com/"+profile.xh;clVia="dm"}
  const u=$("clU").value.trim();if(!/^https:\/\/[^\s<>"]+\.[^\s<>"]+$/.test(u)||u.length>200){$("clE").textContent=profile.xh?"先に「𝕏 ポストする」を押してください":"確認の言葉を書いたページのURL（https://〜）を貼ってください";if(!profile.xh)$("clMore").open=true;return}
  if(!profile.name){$("clS").classList.remove("open");say("表示名を決めてください");editProfile();return}
  if(DEMO){$("clBody").hidden=true;$("clG").hidden=true;$("clDone").hidden=false;$("clDone").textContent="見本なので送信はしていません。本番ではこのまま運営に届きます。";return}
  $("clG").disabled=true;
  try{const batch=F.writeBatch(DB);batch.set(F.doc(DB,"claims",s.id+"_"+me),{spot:s.id,spotName:[...s.name].slice(0,60).join(""),by:me,name:profile.name,code:$("clC").textContent,proof:u,at:F.serverTimestamp(),via:clVia,...(clKind==="online"?{kind:"online"}:{})});
    batch.set(F.doc(DB,"users",me),{last:F.serverTimestamp()},{merge:true});await batch.commit();
    $("clBody").hidden=true;$("clG").hidden=true;$("clDone").hidden=false;$("clDone").textContent="申請しました。運営が確かめて承認すると、看板があなたのものになります。";}
  catch(err){console.error(err);$("clE").textContent=err.code==="permission-denied"?"送れませんでした（すでに申請済みか、続けて送っています。少し待ってお試しください）":"送れませんでした。電波の良いところでもう一度お試しください"}
  finally{$("clG").disabled=false}});
// ---- 店主へのお知らせ：自分のお店に届いた口コミ・ツカエタ・ツカエナカッタを、アプリを開いたときに知らせる
// 前に見たときの数は、この端末に覚えておく（掲示板のコメントは、これまでどおりチャットのお知らせで届く）
let owItems=[],owT=0,owBusy=false;
const owSeen=()=>{try{return JSON.parse(lsGet("jpyc-own-seen")||"{}")||{}}catch{return{}}};
async function ownerCheck(force){
  if(!me||owBusy)return;const mine=spots.filter(x=>x.by===me).slice(0,10);
  if(!mine.length){owItems=[];owShow();return}
  const seen=owSeen();let changed=false;
  if(force||Date.now()-owT>600000){owBusy=true;owT=Date.now();try{await Promise.all(mine.map(x=>{rvCache.delete(x.id);return loadReviews(x.id)}))}finally{owBusy=false}}
  owItems=[];
  for(const x of mine){
    let k=seen[x.id];if(!k){k=seen[x.id]={ok:(x.ok||[]).length,ng:(x.ng||[]).length,rv:0};changed=true}
    const list=(rvCache.get(x.id)||[]).filter(r=>r.by!==me);
    const nrv=list.filter(r=>rvMs(r.at)>k.rv).length,unrep=list.filter(r=>!r.reply).length;
    const dok=(x.ok||[]).length-k.ok,dng=(x.ng||[]).length-k.ng;
    if(nrv>0||dok>0||dng>0)owItems.push({x,nrv,unrep,dok,dng})}
  if(changed)lsSet("jpyc-own-seen",JSON.stringify(seen));
  owShow()}
function owShow(){const n=owItems.reduce((a,i)=>a+i.nrv+Math.max(0,i.dok)+Math.max(0,i.dng),0);const el=$("owAlert");
  el.hidden=!n;if(n)el.textContent=`🏪 お店へのお知らせ ${n}件 ›`;el.classList.toggle("below",!$("adAlert").hidden)}
function owMark(){const seen=owSeen();for(const x of spots.filter(y=>y.by===me)){const list=(rvCache.get(x.id)||[]);
  seen[x.id]={ok:(x.ok||[]).length,ng:(x.ng||[]).length,rv:Math.max(Date.now(),...list.map(r=>rvMs(r.at)))}}
  lsSet("jpyc-own-seen",JSON.stringify(seen));owItems=[];owShow()}
function openOwner(){
  $("owL").innerHTML=owItems.map(i=>`<li><h3 translate="no">${esc(i.x.name)}</h3>
    ${i.nrv?`<p>💬 新しい口コミが ${i.nrv} 件届きました${i.unrep?`<small>まだ返信していない口コミ：${i.unrep}件</small>`:""}</p>`:""}
    ${i.dok>0?`<p>🎉「ツカエタ」が ${i.dok} 件増えました</p>`:""}
    ${i.dng>0?`<p>🙁「ツカエナカッタ」が ${i.dng} 件増えました<small>払い方・使えるチェーン・営業時間が今と合っているか、見直してみてください。</small></p>`:""}
    <div class="row">${i.nrv?`<button type="button" class="btn hot" data-owrv="${esc(i.x.id)}">口コミを見て返信する</button>`:""}<button type="button" class="btn alt" data-owgo="${esc(i.x.id)}">お店を開く</button>${i.dng>0?`<button type="button" class="btn alt" data-ower="${esc(i.x.id)}">情報を直す</button>`:""}</div></li>`).join("")||'<li class="note2">新しいお知らせはありません。</li>';
  $("owS").classList.add("open");owMark()}
$("owAlert").onclick=openOwner;$("owX").onclick=()=>$("owS").classList.remove("open");
$("owS").addEventListener("click",e=>{if(e.target.id==="owS"){$("owS").classList.remove("open");return}
  const b=e.target.closest("[data-owrv],[data-owgo],[data-ower]");if(!b)return;const id=b.dataset.owrv||b.dataset.owgo||b.dataset.ower;const x=spots.find(y=>y.id===id);if(!x)return;
  $("owS").classList.remove("open");
  if(b.dataset.owrv)openReviews(x);else if(b.dataset.ower)openForm(x);else{if(netMode)setNetMode(false);focusSpot(x)}});
// ---- アップデート情報：新しい機能のお知らせ。版が変わったら、来たことのある人にBOくんが1回だけ知らせる
const UPDATES=[
  {v:"2026-12-19",d:"2026年12月19日",items:[
    ["🎁","記念SBTの申請に気づきやすく","ツカエタを押して記念SBTの条件に届いたとき、その場で「記念SBTを申請する」ボタンが出るようにしました。"],
    ["🕒","時計と訪問カウンター","地図の右上に、今の日時と、今日・昨日・これまでに訪れた人の数を出しました（同じ端末は1日1回だけ数えます。目安です）。"],
    ["🎉","記念SBTのお知らせ","記念SBTを申請した人に、配布したことをスタンプ帳とひとことでお知らせするようにしました。"]]},
  {v:"2026-12-18",d:"2026年12月18日",items:[
    ["≡","メニューにまとめました","一覧にあった「コミュニティ」「あそぶ・その他」を、右上の「≡ メニュー」に移しました。一覧はお店だけになり、すっきり見られます。"],
    ["⚡","地図を軽く","地図やお店の一覧を、前より少ない通信で読むようにしました。開くのが速くなり、たくさんの人が見ても止まりにくくなります。"],
    ["🛍️","ネットのお店もスタンプに","ネットのお店で押した「ツカエタ」も、スタンプ帳・称号・記念SBTの数に入るようになりました。"],
    ["🤝","トップに「縁がつながる地図」","一覧のいちばん上に、ツカエルMAPの想いを出しました。「たたむ」で小さくできます。"],
    ["🤝","ツカエルMAPの想い","お客さんとお店、お客さんとお客さん、お店とお店。JPYCをきっかけに生まれる縁を、ぜんぶつなげる地図をめざしています。「≡ メニュー」の「🤝 ツカエルMAPの想い」から読めます。"],
    ["🤝","店主のおすすめ","オーナー確認済みのお店は、ほかのJPYCのお店を3つまで看板で紹介できるようになりました。お店とお店の縁を、お客さんにもつなげます。看板の「🤝 おすすめのお店を選ぶ」から選べます。"],
    ["🆕","「新着」をひとつに","新しいお店は、一覧の上の「🆕 新着」と、地図の「絞る」の「新着」で見られます。都道府県を選んでおく通知は「🔔 お店が増えたらお知らせ」という名前にしました。"]]},
  {v:"2026-12-17b",d:"2026年12月17日",items:[
    ["🏅","カエルBOの記念SBT","「スタンプ帳」から、カエルBOの記念SBT（ブロンズ：1店舗／シルバー：3店舗／ゴールド：5店舗）を申請できるようになりました。Polygon上の譲渡できない記念トークンで、申請すると運営から順にお届けします。"],
  ]},
  {v:"2026-12-17",d:"2026年12月17日",items:[
    ["📍","現在地から近い順","「近くのお店」を押すと、今いる場所から近い順に並びます。距離もいっしょに出ます。"],
    ["🆕","使われた・チェーン","「最近使われた」、Polygon・Ethereum・Avalanche・Kaia で絞り込めます。"],
    ["✅","使えたら、Xでシェア","「ツカエタ」のあと、ワンタップでXにシェアできます。お店には「最近ここで使われました」と出ます。"],
    ["🗾","エリアのページ","東京・大阪・京都・福岡・オンラインなど、エリアごとのページを作りました。リンクを開くと、そのエリアの地図が出ます。"],
    ["💡","お店を教える","ログインなしで、店名と場所（またはURL）だけ送れます。"],
    ["🏪","お店の方へ","お店の人向けのページを用意しました。無料で載せる手順と、店頭に貼れるステッカーがあります。"],
    ["🐸","アイコンとシェア画像","ホーム画面に追加したときのアイコンと、シェアしたときに出る画像を新しくしました。"],
    ["📱","スマホでも使いやすく","「くわしく」が途中で閉じにくくなり、検索すると一覧も絞られます。ページの読み込みも軽くしています。"],
  ]},
  {v:"2026-12-15b",d:"2026年12月15日",items:[
    ["✨","看板をすっきり","看板には、場所・払い方・ツカエタ・経路だけを出すようにしました。口コミやお店の情報は「くわしく」の中にあります。"],
    ["📲","お店のアプリと連携","キッチンカーのアプリで公開されている出店予定を、自動で地図に出せるようになりました（まずは、おにぎり屋かなたけさん）。"],
    ["🗺️","移動販売の看板","決まった場所がないキッチンカーは、出店の日だけ出店場所に出ます。一覧から開くと、次の出店場所で看板が開きます。"],
    ["📝","入力が消えない","登録フォームの入力は、自動で下書きとして残ります。閉じてしまっても、開き直せば続きから入力できます。"],
    ["⏰","時刻は「時」「分」で選択","営業時間や出店時間は、00〜23時・00〜59分から選べます。"],
    ["🧪","実証実験のお店","期間限定で使えるお店は「🧪 実証実験・○/○まで」と出ます。期間が終わると、地図から自動で消えます。"],
    ["✅","「ツカエタ」のお店が上に","一覧は、最近「ツカエタ」があったお店から順に並ぶようになりました。"],
    ["💇","カテゴリ「美容・サロン」","美容室・理容室・ネイル・エステなどのカテゴリを追加しました。"],
    ["📅","出店予定だけをかんたん編集","移動販売のお店は、看板の「📅 出店予定を編集」から予定だけを直せます。「⧉ 1週間後にコピー」で毎週の予定もすぐ作れます。"],
    ["🌅","移動販売は朝から表示","出店の日は朝6時から、営業時間つきで地図に「🚚 移動販売」と出ます。"],
    ["🚚","キッチンカーは住所なしでOK","「移動販売」にチェックすると、住所は空欄やエリア（東京・埼玉など）のままで登録できます。看板は出店予定の場所に立ちます。"],
    ["📍","住所の確認","住所と、地図で見つかった場所の都道府県が違うときは、お知らせが出るようにしました。"],
  ]},
  {v:"2026-12-14c",d:"2026年12月14日",items:[
    ["🗓","最終確認日","お店ごとに「最終確認」の日付が出ます。「ツカエタ」の報告や、お店の情報を直して保存した日がつきます。情報の新しさが一目でわかります。"],
    ["📈","今月増えたお店","一覧の上に、今月新しく載ったお店の数を出しています。"],
    ["💬","口コミ","JPYCで払ったときの様子を、タグとひとことで残せます。「ツカエタ」か「ツカエナカッタ」を押した人だけが書け、お店の人は返信できます。点数は付けません。"],
    ["🏪","オーナー申請","ほかの人が登録したお店でも、店主さんなら看板の「🏪 お店の方へ → オーナー申請」から、お店のXで確認ポストするだけで引き継げます。ネットのお店も同じです。"],
    ["✅","店主確認済みバッジ","店主さんが管理しているお店には「✓ 店主確認済み」、登録した人がお店に確認したお店には「☑ お店に掲載確認済み」が付きます。"],
    ["📄","お店ごとの紹介ページ","シェアしたお店のリンクを開くと、住所・払い方・口コミがまとまった紹介ページが出ます。"],
    ["✨","使い方をシンプルに","使い方は3ステップの要点と、開いて読む項目に分けました。説明文も短くしています。"],
    ["🛍️","オンライン","一覧の上の「オンライン」タブから、ネットで使えるお店を開けます。"],
    ["🔗","URLだけで情報提供","「JPYC使えます」と書かれたXの投稿や記事のURLを貼るだけで、お店の情報を運営に送れます。"],
    ["🏪","店主へのお知らせ","自分のお店に口コミや「ツカエタ」「ツカエナカッタ」が届くと、アプリを開いたときにお知らせします。そこから口コミに返信できます。"],
    ["🖨️","店頭POP","お店の人は、自分のお店のピンから「JPYC使えます」のPOPを作って印刷できます。QRを読むと地図でそのお店が開きます。"],
    ["🗾","はじめに開く地図","はじめて開いたときに、お店がある場所が見えるように地図を合わせます。"],
    ["🔍","「絞る」が分かりやすく","地図の「絞る」に説明と件数が付きました。選んでいるときは横の✕で解除できます。"]]},
  {v:"2026-12-13",d:"2026年12月13日",items:[
    ["🆕","新着","地図のお店とネットのお店の新着（2週間以内）を、一覧の上にまとめて表示します。📍は地図、🛍️はネットのお店です。"],
    ["🚚","移動販売の出店予定","キッチンカー・移動販売は、出店予定を3か月先まで入れられます。当日は朝6時から、終了の30分後まで、その場所に営業時間つきで「移動販売」と出ます。"],
    ["📍","お店の登録がかんたんに","住所を入れれば、看板を住所の場所に自動で置きます。住所と看板の位置がずれているときは、保存の前に知らせます。"],
    ["🎉","登録したらXで知らせる","登録が終わった画面から、そのままXに投稿できます。"]]},
  {v:"2026-12-12",d:"2026年12月前半",items:[
    ["📣","みんなの使えた報告","「ツカエタ」のひとことが「≡ メニュー」から見られます。"],
    ["🏅","称号","登録や「ツカエタ」の数に応じて、スタンプ帳に称号が増えます。"],
    ["⛩️","神社・お寺","お賽銭や御朱印にJPYCが使える場所を、カテゴリで探せます。"],
    ["✅","いつ使えたかがわかる","最後に「ツカエタ」があった日を、お店ごとに表示します。"],
    ["💡","ログインなしで情報を送る","知っているお店を、ログインせずに運営へ知らせられます。"],
    ["📘","JPYCはじめてガイド","JPYCの手に入れ方から、お店での払い方までをまとめました。"]]}];
const UP_VER=UPDATES[0].v;
function upUnseen(){return lsGet("jpyc-up-seen")!==UP_VER}
function upMark(){lsSet("jpyc-up-seen",UP_VER);$("upN").hidden=true;syncMenuAlerts()}
function openUpdates(){const li=u=>`<ul>${u.items.map(([e,t,x])=>`<li><b>${e} ${esc(t)}</b><span>${esc(x)}</span></li>`).join("")}</ul>`;
  // 最新だけ開いて見せ、それより前は日付をタップで開く
  $("upL").innerHTML=UPDATES.map((u,i)=>i===0?`<section><h3>${esc(u.d)}<small>最新</small></h3>${li(u)}</section>`:`<details class="upOld"><summary>${esc(u.d)}<small>${u.items.length}件</small></summary>${li(u)}</details>`).join("");
  $("upS").classList.add("open");upMark()}
$("upB").onclick=()=>{$("hpS").classList.remove("open");openUpdates()};
if($("menuUp"))$("menuUp").onclick=()=>{$("hpS").classList.remove("open");openUpdates()};
$("upX").onclick=()=>$("upS").classList.remove("open");
$("upS").addEventListener("click",e=>{if(e.target.id==="upS")$("upS").classList.remove("open")});
// はじめて来た人には出さない（その人にとっては全部が新しいので）。来たことのある人にだけ、BOくんが1回知らせる
const upFirst=!lsGet("jpyc-bo-hi");if(upFirst)lsSet("jpyc-up-seen",UP_VER);
$("upN").hidden=!upUnseen();syncMenuAlerts();
if(!upFirst&&upUnseen())setTimeout(()=>{if(document.querySelector(".sheet.open")||!$("boSay").hidden)return;
  boHtml(`<b class="beT">📢 アップデートしました！</b><span class="beS">新しい機能が増えました。</span><span class="beB"><button type="button" class="beX" data-boup>くわしく見る</button></span>`,20000)},5000);
document.addEventListener("click",e=>{if(e.target.closest("[data-boup]")){$("boSay").hidden=true;openUpdates()}});
// 新着（14日以内）：地図のお店とネットで使えるお店をまとめて、一覧の上に出す
function newItems(){let on=[];try{on=onlineList}catch{}
  return [...spots.filter(isNew).map(x=>({k:"map",x})),...on.filter(isNew).map(x=>({k:"net",x}))].sort((a,b)=>(ms(b.x.at)||0)-(ms(a.x.at)||0))}
const nwKind=i=>i.k==="net"?"🛍️":"📍";
function nwStrip(){const el=$("nwStrip");if(!el)return;const nw=newItems();el.hidden=!nw.length;
  if(nw.length)$("nwLast").innerHTML=`${nwKind(nw[0])} <span translate="no">${esc(nw[0].x.name)}</span>${nw.length>1?` <small translate="no">+${nw.length-1}</small>`:""}`}

// 運営：確認済みリストからまとめて登録（いまはネットのお店）
let imItems=[];
const normU=u=>String(u||"").trim().replace(/\/+$/,"").toLowerCase();
async function imLoad(){
  $("imE").textContent="";$("imL").innerHTML="";$("imGo").disabled=true;
  let u=$("imU").value.trim();if(!/^\/import\/[\w.-]+\.json$/.test(u)){$("imE").textContent="/import/〇〇.json の形で入れてください";return}
  try{const j=await fetch(u+"?t="+Date.now()).then(r=>{if(!r.ok)throw 0;return r.json()});
    const have=new Set(onlineList.map(o=>normU(o.url))),haveN=new Set(onlineList.map(o=>o.name));
    const haveS=new Set(spots.map(o=>norm(o.name)));
    imItems=(j.items||[]).filter(x=>x&&x.name&&((x.kind==="online"&&/^https:\/\//.test(x.url))||(x.kind==="spot"&&x.addr))).map(x=>({...x,dup:x.kind==="spot"?haveS.has(norm(x.name)):(have.has(normU(x.url))||haveN.has(x.name))}));
    $("imInfo").textContent=`${j.title||""}　${imItems.length}件（すでに載っている${imItems.filter(x=>x.dup).length}件は外しています）`;
    $("imL").innerHTML=imItems.map((x,i)=>`<li class="${x.dup?"dup":""}" data-imi="${i}"><input type="checkbox" ${x.dup?"disabled":"checked"} aria-label="${esc(x.name)}"><span><b translate="no">${x.kind==="spot"?"📍":"🛍️"} ${esc(x.name)}</b>　${esc(x.kind==="spot"?x.cat:x.genre)}<small translate="no">${esc(x.kind==="spot"?x.addr:x.url)}${x.note?"　"+esc(x.note):""}</small></span></li>`).join("");
    $("imGo").disabled=!imItems.some(x=>!x.dup);
  }catch{$("imE").textContent="リストを読み込めませんでした"}}
// ---- 出店予定だけを直す画面（移動販売のお店の店主・運営）
let seSpot=null;
function openSchEd(s){if(!s)return;seSpot=s;$("seN").textContent=s.name;$("seE").textContent="";$("seL").innerHTML="";
  schedOf(s).forEach(x=>addSchRow(x,$("seL")));if(!$("seL").children.length)addSchRow(null,$("seL"));
  $("seS").classList.add("open")}
$("seAdd").onclick=()=>addSchRow(null,$("seL"));
$("seX").onclick=()=>$("seS").classList.remove("open");
$("seS").addEventListener("click",e=>{if(e.target.id==="seS")$("seS").classList.remove("open")});
$("seGo").onclick=async()=>{if(!seSpot)return;const b=$("seGo");b.disabled=true;$("seE").textContent="保存しています…";
  try{const rs=await readSched($("seL"));if(rs.err){$("seE").textContent=rs.err;return}
    await store.update(seSpot.id,{sched:rs.sched,ck:Math.round(srvNow())});
    $("seS").classList.remove("open");say(rs.sched.length?`出店予定を保存しました（${rs.sched.length}件）`:"出店予定を空にしました",3000)}
  catch(e){$("seE").textContent="保存できませんでした。もう一度お試しください（"+(e.code||e.message||e)+"）"}
  finally{b.disabled=false}};
$("imB").onclick=()=>{$("imS").classList.add("open");imLoad()};
$("imX").onclick=()=>$("imS").classList.remove("open");
$("imLoad").onclick=imLoad;
$("imGo").onclick=async()=>{
  if(!admin||!me){$("imE").textContent="運営のアカウントでログインしてください";return}
  const sel=[...$("imL").querySelectorAll("li")].filter(li=>li.querySelector("input:checked"));
  if(!sel.length)return;$("imGo").disabled=true;let ok=0,ng=0,dp=0;
  for(const li of sel){const x=imItems[+li.dataset.imi];
    if(x.kind==="spot"){
      try{const g=await geocode(x.addr);if(!g)throw new Error("geo");
        // 同じ場所（30m以内）に、名前が似たお店がもうあれば登録しない（表記ゆれの重複を防ぐ）
        {const k=t=>norm(t).toLowerCase().replace(/[\s・（）()]/g,"");const kn=k(x.name);
         if(spots.some(o=>distM({lat:+g.lat,lng:+g.lng},o)<30&&(k(o.name).includes(kn.slice(0,4))||kn.includes(k(o.name).slice(0,4)))))throw new Error("dup")}
        let pref=prefOf(x.addr);if(!pref){const rv=await reverse(g);pref=rv?.pref||0}if(!pref)throw new Error("pref");
        const b={name:x.name.slice(0,60),addr:x.addr.slice(0,120),cat:normCat(x.cat),how:HOWS.includes(x.how)?x.how:HOWS[0],note:(x.note||"").slice(0,300),url:/^https:\/\//.test(x.url||"")?x.url.slice(0,200):"",
          lat:+g.lat.toFixed(6),lng:+g.lng.toFixed(6),pref,oc:!!x.oc,ig:"",xa:"",open:"",close:"",closed:[],hoursNote:(x.hoursNote||"").slice(0,60),trialUntil:/^\d{4}-\d{2}-\d{2}$/.test(x.until||"")?new Date(x.until+"T23:59:59+09:00").getTime():0,photo:"",tags:(x.tags||"").slice(0,60),wallets:[],
          promo:"",promoUntil:0,mobile:!!x.mobile,plan:"",sched:[],liveUntil:0,payNet:(x.payNet||[]).filter(n=>NETS.includes(n)),pay:""};
        await store.add({...b,by:me,at:srvNow(),ok:[],ng:[],...(fb?{xh:profile.xh||"",xid:profile.xid||"",wa:profile.wa||""}:{})});
        li.classList.add("ok");li.querySelector("input").checked=false;li.querySelector("input").disabled=true;ok++}
      catch(e){if(e.message==="dup"){li.classList.add("dup");li.querySelector("input").checked=false;dp++}else{li.classList.add("ng");ng++;console.error(e)}}
      continue}
    const body={name:x.name.slice(0,60),url:x.url.slice(0,200),genre:GENRES.includes(x.genre)?x.genre:"その他",note:(x.note||"").slice(0,200),payNet:(x.payNet||[]).filter(n=>NETS.includes(n)),oc:false};
    try{if(DEMO){window.__imAdded=(window.__imAdded||0)+1}else await F.addDoc(F.collection(DB,"online"),{...body,by:me,at:Date.now(),ok:[],ng:[],xh:profile.xh||"",xid:profile.xid||"",wa:profile.wa||""});li.classList.add("ok");li.querySelector("input").checked=false;li.querySelector("input").disabled=true;ok++}
    catch(e){li.classList.add("ng");ng++;console.error(e)}}
  say(`${ok}件登録しました${ng?`（${ng}件はできませんでした）`:""}${dp?`（${dp}件は近くに同じお店があるので外しました）`:""}`);$("imInfo").textContent+=`　→ 登録 ${ok}件${ng?`・失敗 ${ng}件`:""}${dp?`・重複で外した ${dp}件`:""}`};

function openNew(){const nw=newItems();
  $("newL").innerHTML=nw.length?nw.map(i=>{const x=i.x,d=x.at?md(ms(x.at)):"";
    const sub=i.k==="net"?`<span class="k net">🛍️ ネット</span><small>${esc(x.genre||"")}</small>`:`<span class="k map">📍 地図</span><small>${esc(PREFS[x.pref-1]||"")}</small>`;
    return `<li><button type="button" data-nwo="${i.k}" data-id="${esc(x.id)}">${sub}<b translate="no">${esc(x.name)}</b><small>登録日 <span translate="no">${esc(d)}</span></small></button></li>`}).join(""):'<li class="note2">この2週間に登録されたお店はありません。</li>';
  $("newS").classList.add("open")}
$("nwStrip").onclick=openNew;$("newWt").onclick=()=>{$("newS").classList.remove("open");openWatch()};$("newX").onclick=()=>$("newS").classList.remove("open");
$("newS").addEventListener("click",e=>{if(e.target.id==="newS"){$("newS").classList.remove("open");return}
  const b=e.target.closest("[data-nwo]");if(!b)return;$("newS").classList.remove("open");
  if(b.dataset.nwo==="map"){const x=spots.find(y=>y.id===b.dataset.id);if(x){if(netMode)setNetMode(false);focusSpot(x)}}
  else{setNetMode(true);netOpen.add(b.dataset.id);renderNet();setTimeout(()=>{const li=$("netList").querySelector(`[data-nx="${CSS.escape(b.dataset.id)}"]`);if(li)li.closest("li").scrollIntoView({behavior:"smooth",block:"center"})},120)}});
// パソコンで「ネットのお店」を選んだときは、地図の代わりにショップのカードを大きく並べる
function renderNetPane(L2){const el=$("netPane");if(!el)return;const g=$("ng").value;
  const genres=[...new Set(onlineList.map(o=>o.genre||"その他"))];
  el.innerHTML=`<div class="npHead"><div><h2>オンラインのお店</h2><p>${L2.length}件　ネットショップ・ECサイトなど。地図のピンには出しません。リンク先のURLを確かめてからご利用ください。</p></div><button type="button" class="btn alt" data-npmap>実店舗（地図）</button></div>
  ${genres.length>1?`<div class="npG"><button type="button" data-npg="" class="${g?"":"on"}">すべて</button>${genres.map(x=>`<button type="button" data-npg="${esc(x)}" class="${g===x?"on":""}">${esc(x)}</button>`).join("")}</div>`:""}
  <div class="npGrid">${L2.map(o=>{const ok=(o.ok||[]).length;return `<article class="npC">
    <div class="npT"><span class="t2">${esc(o.genre||"その他")}</span>${isNew(o)?'<span class="t2 new">NEW</span>':""}${vBadge(o)}</div>
    <h3 translate="no">${esc(o.name)}</h3><p class="npD" translate="no">${esc(hostOf(o.url))}</p>
    ${(o.payNet||[]).length?`<p class="npN">⛓ ${o.payNet.map(esc).join("・")}</p>`:""}
    ${o.note?`<p class="npM" translate="no">${esc(o.note)}</p>`:""}${o.ig||o.xa?`<p class="igR">${snsHtml(o)}</p>`:""}
    <p class="npK">${ok?`✅ ツカエタ ${ok}`:esc(checkText(o))}</p>
    <div class="npA"><a class="btn hot netGo" href="${esc(o.url)}" target="_blank" rel="noopener nofollow ugc">ショップを開く ↗</a><button type="button" class="btn alt" data-npd="${esc(o.id)}">くわしく</button></div></article>`}).join("")||`<p class="npE">${onlineList.length?"条件に合うショップはありません":"まだ登録がありません"}</p>`}
  <button type="button" class="npAdd" data-reg>＋ ネットショップを登録する（無料）</button></div>`}
// ネットのお店へ直接飛ぶリンク（/#net-ID）：一覧を開いて、そのお店のくわしい内容を開いた状態にする
let netHashDone=false;
function netHash(){if(netHashDone)return;const m=location.hash.match(/^#(net|nclaim)-([A-Za-z0-9_-]{1,64})$/);if(!m){netHashDone=true;return}
  const o=onlineList.find(x=>x.id===m[2]);if(!o)return;if(m[1]==="nclaim")setTimeout(()=>claimFromLink(o,"online"),1000);netHashDone=true;setNetMode(true);netOpen.add(o.id);renderNet();
  if(innerWidth<=600&&!document.body.classList.contains("listOpen"))$("sideT").click();
  setTimeout(()=>{const b=document.querySelector(`#netList [data-nx="${CSS.escape(o.id)}"]`);const c=document.querySelector(`#netPane [data-npd="${CSS.escape(o.id)}"]`);const li=b&&b.closest("li");(innerWidth>600&&c?c.closest("article"):li)?.scrollIntoView({block:"start"});if(li){li.classList.add("hl");setTimeout(()=>li.classList.remove("hl"),2500)}},900)}
// ネットのお店を開くのを少しでも速く：ボタンに指やマウスが乗った時点で、そのお店のサーバーへ先に接続しておく
// （お店のページそのものの重さは変えられないが、接続の待ち時間を省ける）
const netWarm=new Set();
function warmNet(url){let u;try{u=new URL(url)}catch{return}if(u.protocol!=="https:"||netWarm.has(u.origin))return;netWarm.add(u.origin);
  for(const rel of ["dns-prefetch","preconnect"]){const l=document.createElement("link");l.rel=rel;l.href=u.origin;if(rel==="preconnect")l.crossOrigin="anonymous";document.head.appendChild(l)}
  const l2=document.createElement("link");l2.rel="preconnect";l2.href=u.origin;document.head.appendChild(l2);
  const pf=document.createElement("link");pf.rel="prefetch";pf.href=u.href;pf.as="document";pf.referrerPolicy="no-referrer";document.head.appendChild(pf)}
for(const ev of ["pointerenter","touchstart","focusin"])document.addEventListener(ev,e=>{const a=e.target.closest&&e.target.closest("a.netGo");if(a)warmNet(a.href)},{capture:true,passive:true});
function renderNet(){
  const nn=onlineList.length;
  $("netN").textContent=nn?` (${nn})`:"";sumText();nwStrip();try{freshUI()}catch{}
  if(!netMode)return;
  const q=norm($("nq").value),g=$("ng").value,ch=$("fn")?$("fn").value:"";
  const L2=onlineList.filter(o=>(!g||o.genre===g)&&(!ch||(o.payNet||[]).includes(ch))&&(!q||norm((o.name||"")+(o.note||"")+(o.genre||"")+hostOf(o.url)).includes(q))&&(freshMode!=="new"||isNew(o))&&(freshMode!=="used"||okTime(o)>0))
    .sort((a,b)=>freshMode==="used"?okTime(b)-okTime(a):freshMode==="new"?(ms(b.at)||0)-(ms(a.at)||0):(b.ok||[]).length-(a.ok||[]).length||(b.at||0)-(a.at||0));
  const shown=L2.slice(0,netShow);renderNetPane(L2);
  $("netList").innerHTML=L2.length?shown.map(o=>{
    const mine=me&&(o.by===me||admin);const ok=(o.ok||[]).length,ng=(o.ng||[]).length,op=netOpen.has(o.id);
    const voted=me&&(o.ok||[]).includes(me)?" on":"",votedN=me&&(o.ng||[]).includes(me)?" on":"";
    return `<li class="net${op?" open":""}">
      <div class="nrow"><button type="button" class="nsum" data-nx="${esc(o.id)}" aria-expanded="${op}">
        <span class="nh"><b translate="no">${esc(o.name)}</b><span class="t2">${esc(o.genre||"その他")}</span>${isNew(o)?'<span class="t2 new">NEW</span>':""}${vBadge(o)}</span>
        <span class="dom"><span translate="no">${esc(hostOf(o.url))}</span>${ok?` ・ <b class="okc">✅ ツカエタ ${ok}</b>`:""}</span>
        <span class="chev" aria-hidden="true">${op?"▴":"▾"}</span></button>
        <a class="btn go netGo" href="${esc(o.url)}" target="_blank" rel="noopener nofollow ugc">開く ↗</a></div>
      ${op?`<div class="ndet">
        ${(o.payNet||[]).length?`<div class="dom">⛓ ${o.payNet.map(esc).join("・")}</div>`:""}
        ${o.note?`<div class="nn" translate="no">${esc(o.note)}</div>`:""}${o.ig||o.xa?`<div class="igR">${snsHtml(o)}</div>`:""}
        ${usedHtml(o)}
        <div class="chk2">${esc(checkText(o))}</div>
        <div class="row"><button type="button" class="btn alt${voted}" data-nv="ok" data-id="${esc(o.id)}">ツカエタ ${ok}</button><button type="button" class="btn alt${votedN}" data-nv="ng" data-id="${esc(o.id)}">ツカエナカッタ ${ng}</button></div>
        <div class="row sm"><button type="button" class="lnk" data-nshare="${esc(o.id)}">Xでシェア</button><button type="button" class="lnk" data-nrp="${esc(o.id)}">通報</button>${mine?`<button type="button" class="lnk" data-ned="${esc(o.id)}">編集</button><button type="button" class="lnk" data-ndel="${esc(o.id)}">削除</button>`:""}${(fb||DEMO)&&!o.ov?(me&&o.by===me?`<div class="clmL"><span><b>📨 お店に知らせる</b><small>オーナー申請の案内文をコピーします</small></span><button type="button" data-nclinv="${esc(o.id)}">案内をコピー</button></div>`:`<div class="clmL"><span><b>🏪 お店の方へ</b><small>この掲載を無料で管理できます</small></span><button type="button" data-nclaim="${esc(o.id)}">オーナー申請 ›</button></div>`):""}</div>
        <small class="mute">登録 ${esc(ymd(o.at).replace(/-/g,"/"))}${xLink(o)}</small></div>`:""}</li>`}).join("")
      +(L2.length>shown.length?`<li class="more"><button type="button" class="btn alt" id="netMore">もっと見る（残り ${L2.length-shown.length} 件）</button></li>`:"")
    :`<li class="empty"><strong>${onlineList.length?"オンラインでは見つかりませんでした":"まだ登録がありません"}</strong>JPYCで払えるオンラインのお店を知っていたら、最初の1件を登録してください。</li>`;
}
$("netList").addEventListener("click",async e=>{
  if(e.target.closest("#netMore")){netShow+=NET_PAGE;renderNet();return}
  const nx=e.target.closest("[data-nx]");if(nx){const id=nx.dataset.nx;netOpen.has(id)?netOpen.delete(id):(netOpen.add(id),warmNet(onlineList.find(x=>x.id===id)?.url||""));renderNet();return}
  const v=e.target.closest("[data-nv]"),ed=e.target.closest("[data-ned]"),dl=e.target.closest("[data-ndel]"),rp=e.target.closest("[data-nrp]"),sh=e.target.closest("[data-nshare]");
  if(v){const o=onlineList.find(x=>x.id===v.dataset.id);if(!o||!needLogin())return;
    const ok=new Set(o.ok||[]),ng=new Set(o.ng||[]);const A=v.dataset.nv==="ok"?ok:ng,B=v.dataset.nv==="ok"?ng:ok;
    if(A.has(me))A.delete(me);else{A.add(me);B.delete(me)}
    const stamp=v.dataset.nv==="ok"&&ok.has(me);
    try{if(F&&DB)await F.updateDoc(F.doc(DB,"online",o.id),stamp?{ok:[...ok],ng:[...ng],okAt:F.serverTimestamp()}:{ok:[...ok],ng:[...ng]});else{o.ok=[...ok];o.ng=[...ng];if(stamp)o.okAt=Date.now();renderNet()}
      if(stamp){const op=sbtOpenTiers({id:o.id,name:o.name,net:true});say(op.length?`ありがとうございます！🎁 ${op.map(t=>t[1]).join("・")}の記念SBTを申請できます。スタンプ帳から申請してね`:"ありがとうございます！スタンプ帳にスタンプが1つたまりました",op.length?7000:4000)}}catch(err){console.error(err);say(quotaErr(err)?"いまアクセスが集中していて、記録できませんでした。夕方5時ごろ以降に、もう一度押してください":"記録できませんでした",8000)}}
  if(ed){const o=onlineList.find(x=>x.id===ed.dataset.ned);if(o)openNetForm(o)}
  if(dl){if(!dl.dataset.sure){dl.dataset.sure=1;dl.textContent="本当に削除";return}
    try{if(F&&DB)await F.deleteDoc(F.doc(DB,"online",dl.dataset.ndel));else{onlineList=onlineList.filter(x=>x.id!==dl.dataset.ndel);renderNet()}say("削除しました")}catch{say("削除できませんでした")}}
  if(rp){const o=onlineList.find(x=>x.id===rp.dataset.nrp);if(o)openReport(o)}
  if(sh){const o=onlineList.find(x=>x.id===sh.dataset.nshare);if(o)window.open("https://x.com/intent/post?text="+encodeURIComponent(`「${o.name}」はJPYCで払えるネットショップ！\n${o.url}\n#JPYC #JPYCツカエルMAP`),"_blank","noopener")}
});
function openNetForm(o){
  if(!needLogin())return;onEditing=o||null;tipRef=null;$("oE").textContent="";
  $("onH").textContent=o?"🛍️ ネットショップを編集":"🛍️ ネットショップを登録";$("onSteps").hidden=!!o;$("oS").textContent=o?"保存する":"登録する";
  $("oN").value=o?.name||"";$("oU").value=o?.url||"";$("oG").value=o?.genre||"その他";$("oM").value=o?.note||"";
  $("oNet").innerHTML=NETS.map(n=>`<label><input type="checkbox" value="${n}"${(o?.payNet||[]).includes(n)?" checked":""}> ${n}</label>`).join("");
  $("oIg").value=o?.ig?"@"+o.ig:"";$("oXa").value=o?.xa?"@"+o.xa:"";$("oOc").checked=!!o?.oc;$("oOv").checked=!!o?.ov;$("oOvW").hidden=!(admin&&o);$("oOcBox").hidden=!!o?.ov&&!admin;
  $("onS").classList.add("open");setTimeout(()=>$("oN").focus(),50);
}
const closeNetForm=()=>{$("onS").classList.remove("open");onEditing=null};
// 情報提供から登録したときは、登録できたらその情報提供を片付ける
let tipRef=null;
async function tipDone(){const r=tipRef;tipRef=null;if(!r||!F)return;try{await F.deleteDoc(r)}catch(e){console.error(e)}}
$("netAdd").onclick=()=>openNetForm();$("oX").onclick=closeNetForm;$("onS").addEventListener("click",e=>{if(e.target.id==="onS")closeNetForm()});
$("onF").addEventListener("submit",async e=>{
  e.preventDefault();const name=$("oN").value.trim(),url=$("oU").value.trim(),note=[...$("oM").value.trim()].slice(0,200).join("");
  if(!name||!url){$("oE").textContent="ショップ名とURLを入れてください";return}
  if(!/^https:\/\/[^\s<>"]+$/.test(url)||!hostOf(url).includes(".")){$("oE").textContent="URLは https:// で始まるものにしてください";return}
  if(!onEditing&&onlineList.some(x=>hostOf(x.url)===hostOf(url)&&norm(x.url)===norm(url))){$("oE").textContent="このURLはすでに登録されています";return}
  const body={name:name.slice(0,60),url:url.slice(0,200),genre:$("oG").value,note,payNet:[...$("oNet").querySelectorAll("input:checked")].map(i=>i.value),oc:$("oOc").checked};
  if(onEditing&&admin)body.ov=$("oOv").checked;
  {const ig=normIg($("oIg").value);if(ig&&!IG_RE.test(ig)){$("oE").textContent="Instagramは @ユーザー名 か、プロフィールのURLを入れてください";return}body.ig=ig}
  {const xa=normXa($("oXa").value);if(xa&&!XA_RE.test(xa)){$("oE").textContent="Xは @ユーザー名 か、プロフィールのURLを入れてください";return}body.xa=xa}
  const btn=$("oS");btn.disabled=true;
  try{
    if(F&&DB){
      if(onEditing)await F.updateDoc(F.doc(DB,"online",onEditing.id),{...body,ck:Math.round(srvNow())});
      else await F.addDoc(F.collection(DB,"online"),{...body,by:me,at:Date.now(),ok:[],ng:[],xh:profile.xh||"",xid:profile.xid||"",wa:profile.wa||""});
    }else if(onEditing){Object.assign(onEditing,body);renderNet()}else{onlineList.push({...body,id:"l"+Date.now(),by:me,at:Date.now(),ok:[],ng:[]});renderNet()}
    const was=!!onEditing;closeNetForm();if(was)say("更新しました");else{openDone({kind:"net",name:body.name});tipDone()}
  }catch(err){console.error(err);$("oE").textContent="保存できませんでした。もう一度お試しください"}
  finally{btn.disabled=false}
});

// ---- グループ（招待リンクを持っている友達だけ）
let groups=[],unsubGroups=null,grEditing=null;
const grpUnread=()=>{const r=getRead();return groups.filter(g=>g.lastBy&&g.lastBy!==me&&ms(g.lastAt)>(r[g.id]||0)).length};
const meetText=g=>[g.spotName?"📍 "+g.spotName:"",g.meetAt?"🕒 "+new Date(g.meetAt).toLocaleString("ja-JP",{month:"numeric",day:"numeric",weekday:"short",hour:"2-digit",minute:"2-digit"}):""].filter(Boolean).join("　");
function renderGroups(){
  if(!me){$("cm").innerHTML='<li class="note2">ログインすると、友だちだけのグループを作れます。</li>';return}
  const r=getRead();
  $("cm").innerHTML='<li class="gnew"><button type="button" id="gNewB" class="btn hot">＋ グループを作る</button></li>'+(groups.length?groups.map(g=>{const n=g.lastBy!==me&&ms(g.lastAt)>(r[g.id]||0);
    return `<li><button data-g="${esc(g.id)}"><b><span translate="no">${esc(g.name)}</span> <small>${g.members.length}人</small>${n?' <span class="new">新着</span>':""}</b><span translate="no">${esc(meetText(g))}</span><span>${esc(fmt(g.lastAt))}　<span translate="no">${esc(g.lastText||"")}</span></span></button></li>`}).join("")
    :'<li class="note2">まだグループはありません。作ったら「招待リンク」を友だちに送ってください。リンクを開いてログインした人だけが入れます。</li>');
}
function grpBar(){
  const g=groups.find(x=>x.id===view.gid);if(!g)return;
  $("gInfo").innerHTML=(meetText(g)?`<span translate="no">${esc(meetText(g))}</span>`:'<span class="mute">集合場所・日時は未定</span>')+(g.spot&&spots.some(s=>s.id===g.spot)?` <button type="button" class="lnk" id="gMap">地図で見る</button>`:"");
  $("gMem").textContent=g.members.map(u=>g.names&&g.names[u]||"…").join("・")+`（${g.members.length}人）`;
  $("gEdit").hidden=g.owner!==me;$("gLeave").textContent=g.owner===me?"グループを削除":"退出";delete $("gLeave").dataset.sure;
  const gm=$("gMap");if(gm)gm.onclick=()=>{const s=spots.find(x=>x.id===g.spot);if(s){$("chat").classList.remove("open");focusSpot(s)}};
}
$("cm").addEventListener("click",e=>{
  if(e.target.closest("#gNewB")){openGroupForm();return}
  const b=e.target.closest("[data-g]");if(b){const g=groups.find(x=>x.id===b.dataset.g);if(g)openChat({type:"grp",gid:g.id,title:g.name})}
});
function openGroupForm(g,spotId){
  if(!needLogin())return;if(!profile.name){say("表示名を決めてください");editProfile();return}
  grEditing=g||null;$("grE").textContent="";
  $("grH").textContent=g?"👥 集合場所・日時を変更":"👥 グループを作る";$("grS2").textContent=g?"保存する":"作る";
  const sel=$("grP");sel.length=1;[...spots].sort((a,b)=>a.name.localeCompare(b.name,"ja")).forEach(s=>sel.add(new Option(s.name,s.id)));
  $("grN").value=g?.name||"";sel.value=g?.spot||spotId||"";
  const t=g?.meetAt?new Date(g.meetAt-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16):"";$("grT").value=t;
  $("grS").classList.add("open");setTimeout(()=>$("grN").focus(),50);
}
const closeGroupForm=()=>{$("grS").classList.remove("open");grEditing=null};
$("grX").onclick=closeGroupForm;$("grS").addEventListener("click",e=>{if(e.target.id==="grS")closeGroupForm()});
$("gEdit").onclick=()=>{const g=groups.find(x=>x.id===view.gid);if(g)openGroupForm(g)};
$("grF").addEventListener("submit",async e=>{
  e.preventDefault();if(!F||!DB)return;const name=[...$("grN").value.trim()].slice(0,30).join("");if(!name){$("grE").textContent="グループ名を入れてください";return}
  const sp=spots.find(s=>s.id===$("grP").value);const meetAt=$("grT").value?new Date($("grT").value).getTime()||0:0;
  const info={name,spot:sp?sp.id:"",spotName:sp?sp.name.slice(0,60):"",meetAt};
  const btn=$("grS2");btn.disabled=true;
  try{
    if(grEditing){await F.updateDoc(F.doc(DB,"groups",grEditing.id),{...info,lastAt:F.serverTimestamp(),lastText:"集合場所・日時を変更しました",lastBy:me});closeGroupForm();say("保存しました");return}
    const ref=F.doc(F.collection(DB,"groups"));const token=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,"0")).join("");
    const batch=F.writeBatch(DB);
    batch.set(ref,{...info,owner:me,members:[me],names:{[me]:profile.name},lastAt:F.serverTimestamp(),lastText:"グループを作りました",lastBy:me});
    batch.set(F.doc(DB,"groups",ref.id,"keys","main"),{token});
    await batch.commit();closeGroupForm();
    openChat({type:"grp",gid:ref.id,title:name});setTimeout(()=>shareInvite(ref.id,name,token),300);
  }catch(err){console.error(err);$("grE").textContent="保存できませんでした。もう一度お試しください"}
  finally{btn.disabled=false}
});
async function shareInvite(gid,name,token){
  try{if(!token)token=(await F.getDoc(F.doc(DB,"groups",gid,"keys","main"))).data().token}catch{say("招待リンクを作れませんでした");return}
  const url=SITE_URL+"#join-"+gid+"-"+token;const text=`「${name}」グループへの招待です（JPYCツカエルMAP）`;
  if(navigator.share){try{await navigator.share({title:name,text,url});return}catch(e){if(e&&e.name==="AbortError")return}}
  try{await navigator.clipboard.writeText(url);say("招待リンクをコピーしました。LINEなどで友だちに送ってください",5000)}catch{prompt("招待リンク（コピーして送ってください）",url)}
}
$("gInv").onclick=()=>{const g=groups.find(x=>x.id===view.gid);if(g)shareInvite(g.id,g.name)};
$("gLeave").onclick=async()=>{
  const g=groups.find(x=>x.id===view.gid);if(!g)return;const b=$("gLeave");
  if(!b.dataset.sure){b.dataset.sure=1;b.textContent=g.owner===me?"本当に削除する":"本当に退出する";return}
  try{
    if(g.owner===me)await F.deleteDoc(F.doc(DB,"groups",g.id));
    else await F.updateDoc(F.doc(DB,"groups",g.id),{members:F.arrayRemove(me),["names."+me]:F.deleteField()});
    say(g.owner===me?"グループを削除しました":"グループから退出しました");openChat({type:"groups"});
  }catch(err){console.error(err);say("できませんでした")}
};
// 招待リンク（#join-グループID-合言葉）：ログインしてから参加
(function(){const m=location.hash.match(/^#join-([A-Za-z0-9]{10,40})-([0-9a-f]{24,64})$/);if(!m)return;
  try{localStorage.setItem("jpyc-join",m[1]+"-"+m[2])}catch{}history.replaceState(null,"",location.pathname+location.search)})();
async function tryJoin(){
  let v=null;try{v=localStorage.getItem("jpyc-join")}catch{}if(!v||!F||!DB)return;
  const [gid,token]=v.split("-");try{localStorage.removeItem("jpyc-join")}catch{}
  if(groups.some(g=>g.id===gid)){openChat({type:"grp",gid,title:"グループ"});return}
  try{await F.updateDoc(F.doc(DB,"groups",gid),{members:F.arrayUnion(me),["names."+me]:profile.name||"名無し",join:token});
    say("グループに参加しました",4000);setTimeout(()=>{const g=groups.find(x=>x.id===gid);openChat({type:"grp",gid,title:g?g.name:"グループ"})},800)}
  catch(err){console.error(err);say("招待リンクが無効か、グループが満員（20人）です",6000)}
}
setTimeout(()=>{let v=null;try{v=localStorage.getItem("jpyc-join")}catch{}if(v&&fb&&!me){say("グループに参加するには、ログインしてください",6000);openLoginMenu()}},2500);

// ---- 店主のかんたん登録（手順を1つずつ。終わったものに印）
let sgSpot="";
const mySpots=()=>me?spots.filter(x=>x.by===me):[];
function openGuide(){closeHelp?.();$("sgS").classList.add("open");shopGuide()}
const closeGuide=()=>$("sgS").classList.remove("open");
function shopGuide(){
  if(!$("sgS").classList.contains("open"))return;
  const mine=mySpots();if(!mine.some(x=>x.id===sgSpot))sgSpot=(mine.find(x=>x.id===profile.shopId)||mine[0]||{}).id||"";
  const sp=mine.find(x=>x.id===sgSpot);
  const isW=!!(me&&profile.wa),hasQR=!!(sp&&sp.pay&&sp.pay===sp.wa),isMine=!!(sp&&profile.shopId===sp.id),hasMore=!!(sp&&(sp.open||sp.promo||sp.photo||sp.hoursNote));
  $("sgPick").innerHTML=mine.length>1?`<label class="fld"><span>どの看板の手順を見ますか</span><select id="sgSel">${mine.map(x=>`<option value="${esc(x.id)}"${x.id===sgSpot?" selected":""}>${esc(x.name)}</option>`).join("")}</select></label>`:"";
  const st=(done,warn)=>done?'<b class="ok" aria-label="完了">済</b>':warn?'<b class="warn" aria-label="注意">！</b>':'<b class="todo" aria-hidden="true"></b>';
  const step=(done,title,body,btns,warn)=>`<li class="${done?"done":""}">${st(done,warn)}<div><strong>${title}</strong><p>${body}</p>${btns?`<div class="row">${btns}</div>`:""}</div></li>`;
  const L=[];
  L.push(step(isW,"ウォレットでログイン",
    !me?"支払いQRを出すには、ウォレット（MetaMaskなど）でのログインが必要です。ガス代はかかりません。"
    :isW?`${esc(shortWa(profile.wa))} でログイン中です。`
    :"今はXかGoogleでログインしています。看板は立てられますが、支払いQRを出すにはウォレットでログインし直してください。",
    !me?'<button type="button" class="btn hot" data-sg="wallet">ウォレットでログイン</button><button type="button" class="btn alt" data-sg="login">ほかの方法でログイン</button>':"",me&&!isW));
  L.push(step(!!sp,"お店の看板を立てる",
    sp?`「${esc(sp.name)}」を登録済みです。`:"店名・住所・払い方を入れます。お店の中にいるなら「今いる場所」が早いです。",
    me&&!sp?'<button type="button" class="btn hot" data-sg="here">今いる場所で立てる</button><button type="button" class="btn alt" data-sg="new">住所で立てる</button>':sp?'<button type="button" class="btn alt" data-sg="show">地図で見る</button>':""));
  L.push(step(hasQR,"支払いQRを出す",
    hasQR?"看板に「JPYCで払う（QR）」が出ています。":isW?"看板を編集して「JPYCの受け取り」にチェックを入れ、受け取るチェーンを選びます。チェーンを選んでおくと、「Polygonで払える」などで絞り込む人にも見つけてもらえます。":"ウォレットでログインすると設定できます。",
    sp&&isW&&!hasQR?'<button type="button" class="btn hot" data-sg="edit">看板を編集する</button>':""));
  L.push(step(isMine,"「私の店」に設定する",
    isMine?"店主バッジが付き、お客さんから「店主にメッセージ」が届きます。":"自分のお店だと示します。チャットに店主バッジが付き、お客さんからメッセージを受け取れます。",
    sp&&!isMine?'<button type="button" class="btn hot" data-sg="mine">この看板を私の店にする</button>':""));
  L.push(step(hasMore,"営業時間・キャンペーン・写真（任意）",
    hasMore?"くわしい情報が載っています。":"営業時間を入れると「今営業中」に出ます。期限つきのキャンペーンや、XかInstagramの写真も載せられます。",
    sp?'<button type="button" class="btn alt" data-sg="more">くわしい情報を入れる</button>':""));
  if(sp&&sp.mobile){const ns=schedOf(sp).length;L.push(step(ns>0,"出店予定を入れる（移動販売）",
    ns?`次の出店予定が${ns}件入っています。`:"日付・時間・場所を入れると、地図のその場所に「出店予定」の札が出て、お客さんが会いに来やすくなります。",
    '<button type="button" class="btn alt" data-sg="sched">出店予定を入れる</button>'))}
  L.push(step(false,"お客さんに知らせる",
    "看板へのリンクをXやお店のSNSで紹介してください。英語・韓国語の表示にも対応しているので、訪日客にも届きます。",
    sp?'<button type="button" class="btn alt" data-sg="x">Xでシェア</button><button type="button" class="btn alt" data-sg="copy">リンクをコピー</button>':""));
  $("sgL").innerHTML=L.join("");
}
document.addEventListener("click",e=>{if(e.target.closest("[data-guide]")){e.preventDefault();openGuide()}});
document.addEventListener("click",e=>{if(e.target.closest("[data-sgfind]")){$("sgS").classList.remove("open");if(netMode)setNetMode(false);const q=$("q");q.focus();q.scrollIntoView({block:"center"});say("お店の名前を入れて「探す」を押し、ピンを開いてください",5000)}});
$("sgX").onclick=closeGuide;$("sgS").addEventListener("click",e=>{if(e.target.id==="sgS")closeGuide()});
$("sgS").addEventListener("change",e=>{if(e.target.id==="sgSel"){sgSpot=e.target.value;shopGuide()}});
$("sgL").addEventListener("click",async e=>{
  const b=e.target.closest("[data-sg]");if(!b)return;const a=b.dataset.sg;const sp=mySpots().find(x=>x.id===sgSpot);
  if(a==="wallet"){closeGuide();loginWallet();return}
  if(a==="login"){closeGuide();openLoginMenu();return}
  if(a==="new"){closeGuide();openForm(null);return}
  if(a==="here"){closeGuide();await openForm(null);setTimeout(()=>$("iGeo").click(),200);return}
  if(!sp)return;
  if(a==="show"){closeGuide();focusSpot(sp);return}
  if(a==="sched"){closeGuide();await openForm(sp);setTimeout(()=>{if(!$("schL").children.length)addSchRow(null);$("schL").scrollIntoView({block:"center"})},200);return}
  if(a==="edit"){closeGuide();await openForm(sp);setTimeout(()=>{$("iP")?.scrollIntoView({block:"center"})},200);return}
  if(a==="more"){closeGuide();await openForm(sp);setTimeout(()=>{$("moreD").open=true;$("moreD").scrollIntoView({block:"start"})},200);return}
  if(a==="mine"){if(!profile.name){say("表示名を決めてください");editProfile();return}
    try{const upd={shopId:sp.id,shop:sp.name.slice(0,60)};await F.setDoc(F.doc(DB,"users",me),upd,{merge:true});profile={...profile,...upd};showProfile();render();shopGuide();say("「私の店」に設定しました")}
    catch(err){console.error(err);say("設定できませんでした")}return}
  if(a==="x"){window.open(shareUrl(sp),"_blank","noopener");return}
  if(a==="copy"){navigator.clipboard.writeText(spotUrl(sp)).then(()=>say("リンクをコピーしました")).catch(()=>say(spotUrl(sp),8000));return}
});
// jpyc-map.pages.dev/shop または ?guide=shop で開く
if(new URLSearchParams(location.search).get("back")==="warikan"){history.replaceState(null,"",location.pathname+location.hash);try{sessionStorage.setItem("jpyc-back","warikan")}catch{}setTimeout(()=>{if(!me&&typeof openLoginMenu==="function")openLoginMenu()},1200)}
if(new URLSearchParams(location.search).get("guide")==="shop"){history.replaceState(null,"",location.pathname+location.hash);try{localStorage.setItem("jpyc-help","1")}catch{}setTimeout(openGuide,1200)}

// ---- オンライン中の人（ログインしてページを見ている人。3分以内）
// 書き込みはページを開いている間だけ、2分に1回まで（無料枠の範囲）
const ONLINE_MS=360000;let online=[],presTimer=null,presUnsub=null;
const hideMe=()=>{try{return localStorage.getItem("jpyc-hide-online")==="1"}catch{return false}};
async function beat(){
  if(!F||!DB||!me||!profile.name||hideMe()||document.hidden)return;
  try{await F.setDoc(F.doc(DB,"presence",me),{name:profile.name,xh:profile.xh||"",at:F.serverTimestamp()})}catch(e){/* 2分以内の再送などは無視 */}
}
// ログインしていない人は、チャットの未読とオンライン人数を読まない（データベースの読み込みを減らす）
function stopWatchAll(){try{if(unsubL){unsubL();unsubL=null;lounge=[];firstL=true}}catch{}try{if(presUnsub){presUnsub();presUnsub=null;online=[]}}catch{}clearInterval(presTimer);presTimer=null;try{onlUI()}catch{}try{badge()}catch{}}
function startPresence(){
  if(!F||!DB)return;
  if(!presUnsub)presUnsub=F.onSnapshot(F.query(F.collection(DB,"presence"),F.where("at",">",F.Timestamp.fromMillis(Date.now()-ONLINE_MS)),F.orderBy("at","desc"),F.limit(60)),snap=>{
    online=snap.docs.map(d=>({id:d.id,...d.data({serverTimestamps:"estimate"})}));onlUI()},e=>console.error(e));
  clearInterval(presTimer);presTimer=setInterval(()=>{beat();onlUI()},300000);beat();
}
function onlUI(){
  const now=Date.now(),act=online.filter(o=>o.at&&now-ms(o.at)<ONLINE_MS);
  $("onlN").textContent=`今オンライン ${act.length}人`;
  $("onlL").innerHTML=act.length?act.map(o=>`<span>${esc(o.name)}${o.xh?` <small>@${esc(o.xh)}</small>`:""}</span>`).join(""):'<span class="mute">ログイン中の人はいません</span>';
}
$("onlB").onclick=()=>{const o=$("onlL").hidden;$("onlL").hidden=!o;$("onlB").setAttribute("aria-expanded",o)};
document.addEventListener("visibilitychange",()=>{if(!document.hidden)beat()});

// ---- お問い合わせ（ログインなしでも送れる。ログイン中は従来どおり、連続送信を防ぐ）
function openContact(){$("cqE").textContent="";$("cqS").classList.add("open");setTimeout(()=>$("cqT").focus(),50)}
const closeContact=()=>$("cqS").classList.remove("open");
document.addEventListener("click",e=>{if(e.target.closest("[data-contact]")){e.preventDefault();closeHelp?.();openContact()}});
$("cqX").onclick=closeContact;$("cqS").addEventListener("click",e=>{if(e.target.id==="cqS")closeContact()});
$("helpL").onclick=()=>openHelp();
$("cqF").addEventListener("submit",async e=>{
  e.preventDefault();
  const text=[...$("cqT").value.trim()].slice(0,1000).join(""),reply=[...$("cqR").value.trim()].slice(0,100).join("");if(!text)return;
  if($("cqHp")&&$("cqHp").value){closeContact();say("送信しました。ありがとうございます",4000);return}
  const btn=$("cqF").querySelector("[type=submit]");btn.disabled=true;$("cqE").textContent="";
  try{
    if(me&&F&&DB&&me!=="local"&&me!=="demo"){
      const batch=F.writeBatch(DB);
      batch.set(F.doc(F.collection(DB,"contact")),{by:me,byName:[...(profile.name||idLabel(profile)||"")].slice(0,40).join(""),kind:$("cqK").value,text,reply,at:F.serverTimestamp()});
      batch.set(F.doc(DB,"users",me),{last:F.serverTimestamp()},{merge:true});
      await batch.commit();
    }else{
      if(text.length>260){$("cqE").textContent="ログインなしでは260文字までです。長いときは短くするか、ログインして送ってください";return}
      if(DEMO||!window.X_LOGIN_URL){closeContact();say(DEMO?"お試し表示なので送信はしていません。本番ではこのまま運営に届きます":"今は送れません。時間をおいてお試しください",5000);return}
      const kind=($("cqK").selectedOptions[0]&&$("cqK").selectedOptions[0].textContent)||$("cqK").value;
      const r=await fetch(window.X_LOGIN_URL.replace(/\/$/,"")+"/tip",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({name:("お問い合わせ "+kind).slice(0,60),place:(reply||"返信先なし").slice(0,120),note:(`[${kind}] ${text}`).slice(0,300),url:"",hp:$("cqHp").value})});
      if(r.status===429){$("cqE").textContent="続けて送られています。しばらくしてからもう一度お試しください";return}
      if(!r.ok)throw 0;
    }
    $("cqT").value="";$("cqR").value="";closeContact();say("送信しました。ありがとうございます",4000)}
  catch(err){console.error(err);$("cqE").textContent=err&&err.code==="permission-denied"?"送れませんでした（連続送信は3秒あけてください）":"送れませんでした。もう一度お試しください"}
  finally{btn.disabled=false}
});

// ---- JPYCニュース（公式発表の見出しだけ。記事は元のページで読む）
let newsItems=null;
async function loadNews(){
  if(newsItems)return newsItems;if(!window.X_LOGIN_URL)return[];
  try{const j=await fetch(window.X_LOGIN_URL.replace(/\/$/,"")+"/news").then(r=>r.json());
    newsItems=(j.items||[]).filter(n=>n&&typeof n.t==="string"&&/^https:\/\/(prtimes\.jp|www\.neweconomy\.jp|coinpost\.jp|www\.nikkei\.com|jpyc\.co\.jp|corporate\.jpyc\.co\.jp)\//.test(n.u)&&n.d);}catch{newsItems=null;return[]}
  return newsItems;
}
// 未読の印は「前に開いた後」かつ「2週間以内」の発表だけ
const newsSeen=()=>{let v=0;try{v=+localStorage.getItem("jpyc-news-seen")||0}catch{}return Math.max(v,Date.now()-14*864e5)};
function newsDot(){const n=newsItems&&newsItems[0];$("newsDot").hidden=!(n&&n.d>newsSeen())}
async function openNews(){
  $("nwS").classList.add("open");const seen=newsSeen();const items=await loadNews();
  $("nwL").innerHTML=items.length?items.map(n=>`<li><a href="${esc(n.u)}" target="_blank" rel="noopener"><time>${esc(md(n.d))}${n.s?`・<span translate="no">${esc(String(n.s).slice(0,20))}</span>`:""}</time>${n.d>seen?'<b class="nw">NEW</b>':""}<span translate="no">${esc(n.t)}</span></a></li>`).join(""):'<li class="hint">ニュースを読み込めませんでした。</li>';
  if(items[0]){try{localStorage.setItem("jpyc-news-seen",String(items[0].d))}catch{}}newsDot();
}
const closeNews=()=>$("nwS").classList.remove("open");
$("newsB").onclick=openNews;$("nwX").onclick=closeNews;$("nwS").addEventListener("click",e=>{if(e.target.id==="nwS")closeNews()});
setTimeout(()=>loadNews().then(newsDot),2500);

// ---- 文字を大きく（この端末に覚えておく）
function bigUI(){const on=document.documentElement.classList.contains("big");$("bigB").textContent=on?"文字を標準に戻す":"文字を大きくする";$("bigB").setAttribute("aria-pressed",on);$("fontB").textContent=on?"文字：大":"文字：標準"}
function toggleBig(){const on=!document.documentElement.classList.contains("big");document.documentElement.classList.toggle("big",on);try{localStorage.setItem("jpyc-big",on?"1":"0")}catch{}bigUI();map.invalidateSize()}
$("bigB").onclick=toggleBig;$("fontB").onclick=toggleBig;bigUI();
// 暗い画面の切りかえ（自動→暗い→明るい）
const THEMES={auto:[ICON.moon,"画面：自動"],dark:[ICON.moon,"画面：暗い"],light:[ICON.sun,"画面：明るい"]};
function themeUI(){const t=window.__theme?__theme.get():"auto";const v=THEMES[t]||THEMES.auto;$("themeB").innerHTML=v[0]+`<span>${v[1]}</span>`}
$("themeB").onclick=()=>{if(!window.__theme)return;const n={auto:"dark",dark:"light",light:"auto"}[__theme.get()]||"auto";__theme.set(n);themeUI();say({auto:"画面の明るさを端末の設定に合わせます",dark:"暗い画面にしました",light:"明るい画面にしました"}[n],2500)};themeUI();
map.on("baselayerchange",e=>$("map").classList.toggle("photo",e.name==="航空写真"));$("map").classList.toggle("photo",baseName==="航空写真");

// ---- 使い方（初めての人には、地図を隠さない小さな案内だけ出す。全文は？ボタンから）
const refitMap=()=>requestAnimationFrame(()=>{try{syncMapSize()}catch{}});
function openHelp(){$("hintBar").hidden=true;$("hpS").classList.add("open");$("hpS").querySelector(".card").scrollTop=0;try{localStorage.setItem("jpyc-help","1")}catch{};refitMap()}
const closeHelp=()=>$("hpS").classList.remove("open");
function dismissHint(){$("hintBar").hidden=true;try{localStorage.setItem("jpyc-help","1")}catch{};refitMap()}
$("helpB").onclick=openHelp;$("hpX").onclick=closeHelp;$("hintX").onclick=dismissHint;$("hintHelp").onclick=openHelp;
$("hpS").addEventListener("click",e=>{if(e.target.id==="hpS")closeHelp()});
// はじめての黄色い案内バーは地図の上に出さない。使い方はメニューから開ける。
let menuReturn=null;
function syncMenuAlerts(){
  const chat=$("badge")&&$("badge").style.display!=="none"&&!!$("badge").textContent;
  const up=$("upN")&&!$("upN").hidden;
  const sbt=[...document.querySelectorAll(".stpGo .stpDot")].some(d=>!d.hidden);
  const on=!!(chat||up||sbt);
  const dot=$("menuDot");if(dot)dot.hidden=!on;
  const n=$("menuUpN");if(n)n.hidden=!up;
  const b=$("menuB");if(b)b.setAttribute("aria-label",on?"メニュー（お知らせあり）":"メニュー");
}
function openAppMenu(){
  const m=$("appMenu");if(!m)return;
  m.hidden=false;$("menuB").setAttribute("aria-expanded","true");document.documentElement.classList.add("menuOpen");
  menuReturn=document.activeElement;
  const x=$("menuX");if(x)x.focus();
}
function closeAppMenu(opt){
  const m=$("appMenu");if(!m||m.hidden)return;
  m.hidden=true;$("menuB").setAttribute("aria-expanded","false");document.documentElement.classList.remove("menuOpen");
  const back=menuReturn;menuReturn=null;
  if(!opt||opt.focus!==false){try{(back&&back.focus?back:$("menuB")).focus()}catch{}}
}
if($("menuB"))$("menuB").onclick=()=>$("appMenu").hidden?openAppMenu():closeAppMenu();
if($("appMenu")){
  $("appMenu").addEventListener("click",e=>{
    if(e.target.closest("#menuX")||e.target.id==="menuBg"){closeAppMenu();return}
    if(e.target.closest("#langB,#themeB,#fontB"))return;
    if(e.target.closest("#stpTop,#chatB,#chatMenu,#wtB,#helpB,#menuUp,#addB,#imB,a.menuItem,#fdStrip,#nwStrip,[data-tip],#omB,#newsB,[data-share],#instB"))closeAppMenu({focus:false});
  });
  $("appMenu").addEventListener("keydown",e=>{
    if(e.key!=="Tab"||$("appMenu").hidden)return;
    const items=[...$("appMenu").querySelectorAll("button,a")].filter(el=>!el.hidden&&el.getClientRects().length);
    if(!items.length)return;
    const i=items.indexOf(document.activeElement);
    if(e.shiftKey&&i<=0){e.preventDefault();items[items.length-1].focus()}
    else if(!e.shiftKey&&(i<0||i===items.length-1)){e.preventDefault();items[0].focus()}
  });
}
document.addEventListener("keydown",e=>{if(e.key==="Escape"){
  if($("appMenu")&&!$("appMenu").hidden){closeAppMenu();return}
  closeHelp();if($("hintBar")&&!$("hintBar").hidden)dismissHint()
}});

// ---- 前回のデータ（端末に保存）
let cacheT=0,authed=false;
const CK="jpyc-cache";
function saveCache(){try{localStorage.setItem(CK,JSON.stringify({t:Date.now(),spots:spots.map(s=>({...s,okAt:s.okAt?ms(s.okAt):0}))}))}catch{}}
function loadCache(){try{return JSON.parse(localStorage.getItem(CK)||"null")}catch{return null}}
function modeText(){
  if(cacheT){$("mode").textContent=!navigator.onLine||performance.now()>3000?`電波が弱いため、${md(cacheT)} ${hm(cacheT)} 時点の情報を表示しています。`:"最新の情報を読み込み中…";if(navigator.onLine&&performance.now()<=3000)setTimeout(modeText,3100);return}
  if(authed)authUI();
}
const offStore=()=>{const no=async()=>{say("電波がつながってからもう一度お試しください");throw new Error("offline")};return{add:no,update:no,vote:no,del:no}};
window.addEventListener("offline",()=>{say("電波がありません。前回の情報を表示しています",4000);if(remotePending&&spotsLoaded)render()});
window.addEventListener("online",()=>{if(cacheT)say("電波が戻りました。最新の情報に更新しています…",3000)});

// ---- チャット（みんなの広場 / 店の掲示板 / 店主へのメッセージ）
let curUser=null;
let view={type:"lounge"},unsubMsgs=null,rooms=[],profile={name:"",shopId:"",shop:""};
const readKey="jpyc-read";
const getRead=()=>{try{return JSON.parse(localStorage.getItem(readKey)||"{}")}catch{return{}}};
const setRead=(rid,t)=>{const r=getRead();r[rid]=t;try{localStorage.setItem(readKey,JSON.stringify(r))}catch{}};
const ms=t=>t&&t.toMillis?t.toMillis():(typeof t==="number"?t:Date.now());
let startLive=()=>{};
const fmt=t=>{const d=new Date(ms(t)),n=new Date();return d.toDateString()===n.toDateString()?d.toLocaleTimeString("ja-JP",{hour:"2-digit",minute:"2-digit"}):d.toLocaleDateString("ja-JP",{month:"numeric",day:"numeric"})+" "+d.toLocaleTimeString("ja-JP",{hour:"2-digit",minute:"2-digit"})};
const roomId=(a,b)=>[a,b].sort().join("_");
const shortWa=a=>a?a.slice(0,6)+"…"+a.slice(-4):"";
const xLink=m=>m.xh?` <a class="xh" href="https://x.com/i/user/${encodeURIComponent(m.xid||"")}" target="_blank" rel="noopener">@${esc(m.xh)}</a>`
  :(m.wa&&/^0x[0-9a-f]{40}$/.test(m.wa))?` <a class="xh" href="https://polygonscan.com/address/${m.wa}" target="_blank" rel="noopener">${esc(shortWa(m.wa))}</a>`:"";
const idLabel=p=>p.xh?"@"+p.xh:p.wa?shortWa(p.wa):(p.name||"ログイン中");

// ---- ログイン（X / ウォレット / Google）
let AUTH=null,unsubRooms=null;
function needLogin(){if(!fb||me)return true;say("ログインが必要です（無料・すぐできます）",4000);openLoginMenu();return false}
function openLoginMenu(){$("lm").classList.add("open");$("lm").querySelector("button").focus();checkXStatus()}
// Xログインの休止（無料クレジットが尽きたとき）を確認して、ボタンに出す
let xPaused=false;
async function checkXStatus(){
  if(!window.X_LOGIN_URL)return;
  try{const c=new AbortController();setTimeout(()=>c.abort(),3000);
    const j=await fetch(window.X_LOGIN_URL.replace(/\/$/,"")+"/status",{signal:c.signal,cache:"no-store"}).then(r=>r.json());
    xPaused=j.x==="paused";}catch{return}
  $("lmX").disabled=xPaused;$("lmX").textContent=xPaused?"Xでログイン（休止中）":"Xでログイン";
  if(xPaused)$("lmNote").textContent="Xログインは休止中です。Googleかウォレットでログインしてください（どちらも無料です）。";
}
function closeLoginMenu(){$("lm").classList.remove("open")}
function login(){
  if(!window.X_LOGIN_URL){say("Xログインの準備中です",4000);return}
  location.href=window.X_LOGIN_URL.replace(/\/$/,"")+"/login?site="+encodeURIComponent(location.origin);
}
async function loginGoogle(){
  const {AU,auth}=AUTH;
  try{await AU.signInWithPopup(auth,new AU.GoogleAuthProvider())}
  catch(e){console.error(e);if(e.code!=="auth/popup-closed-by-user"&&e.code!=="auth/cancelled-popup-request")say("Googleでログインできませんでした（"+(e.code||"エラー")+"）",5000)}
}
const WERR={address:"アドレスを確認できませんでした",expired:"時間切れです。もう一度お試しください",nonce:"時間切れです。もう一度お試しください",signature:"署名を確認できませんでした"};
async function loginWallet(){
  const eth=window.ethereum;
  if(!eth){
    $("lmNote").innerHTML=`ウォレットが見つかりません。スマホでは <a href="https://metamask.app.link/dapp/${esc(location.host+new URL(SITE_URL).pathname)}" target="_blank" rel="noopener">MetaMaskアプリで開く</a> か、お使いのウォレットアプリ内のブラウザでこのページを開いてください。`;
    return;
  }
  const base=window.X_LOGIN_URL.replace(/\/$/,"");
  try{
    const [address]=await eth.request({method:"eth_requestAccounts"});
    if(!address)return;
    const n=await fetch(base+"/wallet/nonce").then(r=>r.json());
    const msg=`${location.host} wants you to sign in with your Ethereum account:\n${address}\n\nJPYCツカエルMAP にログインします（ガス代はかかりません）\n\nURI: ${SITE_URL}\nVersion: 1\nChain ID: 1\nNonce: ${n.nonce}\nIssued At: ${n.issuedAt}`;
    const hex="0x"+[...new TextEncoder().encode(msg)].map(b=>b.toString(16).padStart(2,"0")).join("");
    const signature=await eth.request({method:"personal_sign",params:[hex,address]});
    const r=await fetch(base+"/wallet/verify",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({address,signature,nonce:n.nonce,issuedAt:n.issuedAt,exp:n.exp,mac:n.mac})});
    const j=await r.json();
    if(!j.token){say(WERR[j.error]||"ウォレットでログインできませんでした",5000);return}
    await AUTH.AU.signInWithCustomToken(AUTH.auth,j.token);closeLoginMenu();
  }catch(e){console.error(e);if(e&&e.code===4001){say("署名がキャンセルされました");return}say("ウォレットでログインできませんでした",5000)}
}
$("lmX").onclick=()=>{closeLoginMenu();login()};
$("lmW").onclick=loginWallet;
$("lmG").onclick=()=>{closeLoginMenu();loginGoogle()};
$("lmC").onclick=closeLoginMenu;
$("lm").addEventListener("click",e=>{if(e.target.id==="lm")closeLoginMenu()});
const XERR={paused:"Xログインは休止中です。Googleかウォレットでログインしてください（どちらも無料です）。",denied:"Xでの許可がキャンセルされました",state:"ログインの有効期限が切れました。もう一度お試しください",token:"Xとの連携に失敗しました",me:"Xのアカウント情報を取得できませんでした",server:"ログイン処理でエラーが起きました"};
async function finishLogin(){
  const h=location.hash;if(!h.startsWith("#xt=")&&!h.startsWith("#error="))return;
  history.replaceState(null,"",location.pathname+location.search);
  if(h.startsWith("#error=")){say(XERR[h.slice(7)]||"ログインできませんでした",5000);return}
  try{await AUTH.AU.signInWithCustomToken(AUTH.auth,decodeURIComponent(h.slice(4)))}catch(e){console.error(e);say("ログインできませんでした",5000)}
}
function startAuth(){
  const {AU,auth}=AUTH;authed=true;$("loginB").hidden=false;$("chatB").hidden=false;
  finishLogin();
  AU.onAuthStateChanged(auth,async u=>{curUser=u||null;
    let cl={};
    if(u){try{cl=(await u.getIdTokenResult()).claims||{}}catch{}}
    const isX=!!(u&&cl.xid&&u.uid==="x_"+cl.xid);
    const isW=!!(u&&cl.wa&&u.uid==="w_"+cl.wa);
    const isG=!!(u&&u.providerData.some(p=>p.providerId==="google.com"));
    if(u&&!isX&&!isW&&!isG){try{await AU.signOut(auth)}catch{}return}
    me=u?u.uid:null;admin=false;profile={name:"",shopId:"",shop:"",xh:"",xid:"",wa:""};rooms=[];
    try{if(u&&sessionStorage.getItem("jpyc-back")==="warikan"){sessionStorage.removeItem("jpyc-back");say("ログインしました。JPYCわりかんに戻ります");setTimeout(()=>{location.href="/warikan"},1200)}}catch{}
    if(unsubRooms){unsubRooms();unsubRooms=null}
    if(unsubGroups){unsubGroups();unsubGroups=null}groups=[];
    if(me){
      try{startLive()}catch(e){console.error(e)}
      try{admin=(await F.getDoc(F.doc(DB,"admins",me))).exists()}catch{}
      if(rawSpots.length){spots=visSpots();render()}
      try{
        const ref=F.doc(DB,"users",me),d=await F.getDoc(ref),c=d.exists()?d.data():{};
        const id={xh:isX?cl.xh:"",xid:isX?cl.xid:"",wa:isW?cl.wa:""};
        const def=isX?(cl.xn||cl.xh):isW?shortWa(cl.wa):(u.displayName||"Googleユーザー");
        const p={name:[...String(c.name||def||"名無し")].slice(0,20).join(""),shopId:c.shopId||"",shop:c.shop||"",...id};
        if(!d.exists()||c.xh!==p.xh||c.xid!==p.xid||c.wa!==p.wa)await F.setDoc(ref,p,{merge:true});
        profile={...profile,...c,...p};
      }catch(e){console.error(e)}
      unsubGroups=F.onSnapshot(F.query(F.collection(DB,"groups"),F.where("members","array-contains",me)),snap=>{
        groups=snap.docs.map(d=>({id:d.id,...d.data({serverTimestamps:"estimate"})})).sort((a,b)=>ms(b.lastAt)-ms(a.lastAt));
        badge();if(view.type==="groups")renderGroups();if(view.type==="grp"){const g=groups.find(x=>x.id===view.gid);if(g)grpBar();else openChat({type:"groups"})}
      },e=>console.error(e));
      unsubRooms=F.onSnapshot(F.query(F.collection(DB,"dms"),F.where("members","array-contains",me)),snap=>{
        rooms=snap.docs.map(d=>({id:d.id,...d.data({serverTimestamps:"estimate"})})).sort((a,b)=>ms(b.lastAt)-ms(a.lastAt));
        watchDMToast();badge();if(view.type==="inbox")renderInbox();
      },e=>console.error(e));
    }
    showProfile();authUI();modeText();badge();render();watchReports();if(me){startWatch();startPresence();tryJoin()}else stopWatchAll();roomSeenAt={};
    if(me)loadMySbt().then(()=>{paintStampNav();if($("stS").classList.contains("open"))renderSbt()});
    if(me)pendingClaim();
    if($("chat").classList.contains("open"))openChat(view.type==="dm"?{type:"lounge"}:view);
  });
}
function authUI(){
  const b=$("loginB");delete b.dataset.sure;
  b.textContent=me?idLabel(profile):"ログイン";b.classList.toggle("ico",!!me);b.setAttribute("aria-label",me?idLabel(profile)+"（ログイン中）":"ログイン");
  $("addB").style.display="";$("imB").hidden=!admin;syncMenuAlerts();
  $("mode").innerHTML=me?`<b>${esc(idLabel(profile))}</b> でログイン中。お支払い前にお店でもご確認ください。`:"見るだけならログイン不要。看板を立てる・投票・チャットは「ログイン」から（X・ウォレット・Google）。";
  $("cs").querySelector("textarea").placeholder=me?"メッセージを入力":"タップしてログイン";
}
// ログインしていないときに書き込み欄を押したら、ログインの選び方を出す
$("cs").addEventListener("pointerdown",e=>{if(!me&&fb&&e.target.closest("textarea,button[type=submit]")){e.preventDefault();openLoginMenu()}});
$("loginB").onclick=async()=>{
  const b=$("loginB");
  if(!me){$("lmNote").textContent="";openLoginMenu();return}
  if(!b.dataset.sure){b.dataset.sure=1;b.classList.remove("ico");b.textContent="ログアウトする？";setTimeout(()=>{if(b.dataset.sure)authUI()},3000);return}
  try{await F.deleteDoc(F.doc(DB,"presence",me))}catch{}
  try{await AUTH.AU.signOut(AUTH.auth);say("ログアウトしました")}catch{}
};
function unread(){const r=getRead();return rooms.filter(x=>x.lastBy&&x.lastBy!==me&&ms(x.lastAt)>(r[x.id]||0)).length}
function badge(){
  const g=grpUnread(),d=unread(),l=loungeNew(),b=boardNew(),n=d+l+b+g;
  $("tBadge").textContent=d?" "+d:"";$("gBadge").textContent=g?" "+g:"";$("lBadge").textContent=l?" "+l:"";
  $("badge").textContent=n>99?"99+":n||"";$("badge").style.display=n?"inline-block":"none";
  if($("playN"))$("playN").hidden=true;
  syncMenuAlerts();
  document.title=(n?`(${n>99?"99+":n}) `:"")+"JPYCが使える店の地図｜JPYCツカエルMAP";
}
function showProfile(){$("pName").textContent=me?(profile.name||"未設定")+(profile.xh?" @"+profile.xh:profile.wa?" "+shortWa(profile.wa):""):"ログインしていません";$("pShop").textContent=profile.shop?"（"+profile.shop+" 店主）":""}

$("chatB").onclick=()=>openChat({type:"lounge"});
if($("chatMenu"))$("chatMenu").onclick=()=>$("chatB").click();
$("cX").onclick=()=>{$("chat").classList.remove("open")};
$("cBack").onclick=()=>openChat(view.type==="dm"?{type:"inbox"}:{type:"lounge"});
$("cTabs").addEventListener("click",e=>{const b=e.target.closest("[data-t]");if(b)openChat({type:b.dataset.t})});

function openChat(v){
  view=v;$("chat").classList.add("open");map.closePopup();
  if(unsubMsgs){unsubMsgs();unsubMsgs=null}
  const sub=v.type==="spot"||v.type==="dm"||v.type==="grp";
  $("gbar").hidden=v.type!=="grp";if(v.type==="grp")grpBar();
  $("cBack").hidden=!sub;$("cTabs").style.display=sub?"none":"flex";
  [...$("cTabs").children].forEach(b=>b.classList.toggle("on",b.dataset.t===v.type));
  $("onl").hidden=v.type!=="lounge";onlUI();
  $("cTitle").textContent=v.type==="lounge"?"みんなの広場":v.type==="inbox"?"メッセージ":v.type==="reports"?"管理画面":v.title;
  $("cs").style.display=v.type==="inbox"||v.type==="reports"||v.type==="groups"?"none":"flex";
  if(v.type==="groups"){$("cTitle").textContent="グループ";$("cm").className="msgs inbox";renderGroups();return}
  $("cm").className=v.type==="inbox"?"msgs inbox":v.type==="reports"?"msgs reports":"msgs";
  if(v.type==="reports"){renderReports();return}
  if(!F||!DB){$("cm").innerHTML='<li class="note2">お試し表示では、チャットは使えません。</li>';$("cs").style.display="none";return}
  if(v.type==="inbox"){if(!me){$("cm").innerHTML='<li class="note2">ログインすると、お店の人と1対1でやりとりできます。</li>';return}renderInbox();return}
  if(v.type==="dm"&&!rooms.some(r=>r.id===v.rid)){v.pending=true;renderMsgs([]);return}
  $("cm").innerHTML='<li class="note2">読み込み中…</li>';
  const col=msgCol(v);
  unsubMsgs=F.onSnapshot(F.query(col,F.orderBy("at","desc"),F.limit(150)),snap=>{
    const list=snap.docs.map(d=>({id:d.id,ref:d.ref,...d.data({serverTimestamps:"estimate"})})).reverse();
    renderMsgs(list);
    if(v.type==="dm")setRead(v.rid,Date.now()),badge();
    if(v.type==="grp")setRead(v.gid,Date.now()),badge();
  },e=>{console.error(e);$("cm").innerHTML='<li class="note2">読み込めませんでした。</li>'});
}
const msgCol=v=>v.type==="lounge"?F.collection(DB,"chat"):v.type==="spot"?F.collection(DB,"spots",v.id,"comments"):v.type==="grp"?F.collection(DB,"groups",v.gid,"msgs"):F.collection(DB,"dms",v.rid,"msgs");
let shown=[];
// リアクション（a〜f の6種類）
const RX={a:"👍",b:"❤️",c:"😂",d:"🎉",e:"🙏",f:"💴"};
let rxOpen=-1;
function rxHtml(m,i){
  const rx=m.rx||{};
  const chips=Object.keys(RX).filter(k=>(rx[k]||[]).length).map(k=>`<button type="button" class="rx${me&&rx[k].includes(me)?" on":""}" data-rx="${i}|${k}" aria-label="${RX[k]} ${rx[k].length}">${RX[k]}<b>${rx[k].length}</b></button>`).join("");
  const pick=`<span class="rxp${rxOpen===i?" open":""}">${Object.keys(RX).map(k=>`<button type="button" data-rx="${i}|${k}" aria-label="${RX[k]}">${RX[k]}</button>`).join("")}</span>`;
  return `<div class="rxs">${chips}<button type="button" class="rx add" data-rxo="${i}" aria-label="リアクションを付ける">＋😊</button>${pick}</div>`;
}
async function toggleRx(i,k){
  if(!needLogin())return;
  const m=shown[i];if(!m)return;
  const rx={};for(const key of Object.keys(RX)){const l=(m.rx&&m.rx[key])||[];if(l.length)rx[key]=[...l]}
  const l=rx[k]||[];rx[k]=l.includes(me)?l.filter(u=>u!==me):[...l,me];
  if(!rx[k].length)delete rx[k];
  rxOpen=-1;
  try{await F.updateDoc(m.ref,{rx})}catch(e){console.error(e);say("リアクションできませんでした")}
}
function renderMsgs(list){
  shown=list;markSeen();const el=$("cm"),atEnd=el.scrollHeight-el.scrollTop-el.clientHeight<80;
  if(!list.length){el.innerHTML=`<li class="note2">${view.type==="lounge"?"まだ書き込みがありません。JPYCを使えるお店どうし、気軽にあいさつしてみましょう。":view.type==="spot"?"この店への最初の書き込みをどうぞ。使えた感想や情報など。":"最初のメッセージを送ってみましょう。"}</li>`;return}
  el.innerHTML=list.map((m,i)=>`<li class="m${m.by===me?" me":""}"><div class="who"><b translate="no">${esc(m.name||"名無し")}</b>${xLink(m)}${m.shop?`<span class="own"><span translate="no">${esc(m.shop)}</span> <span>店主</span></span>`:""} ・ ${esc(fmt(m.at))}${(m.by===me||admin)&&view.type!=="dm"?` <button class="del" data-x="${i}">削除</button>`:""}</div>${m.text?`<div class="bub" translate="no">${esc(m.text)}</div>`:""}${m.img&&typeof m.img==="string"?`<button type="button" class="mimg" data-img="${esc(m.img)}" aria-label="画像を大きく見る"><span>画像を読み込み中…</span></button>`:""}${rxHtml(m,i)}</li>`).join("");
  loadImgs(el);
  if(atEnd||list[list.length-1]?.by===me)el.scrollTop=el.scrollHeight;
}
$("cm").addEventListener("click",async e=>{
  const ro=e.target.closest("[data-rxo]");if(ro){const i=+ro.dataset.rxo;rxOpen=rxOpen===i?-1:i;renderMsgs(shown);return}
  const rb=e.target.closest("[data-rx]");if(rb){const [i,k]=rb.dataset.rx.split("|");toggleRx(+i,k);return}
  const x=e.target.closest("[data-x]");if(x){const m=shown[+x.dataset.x];if(!m)return;if(!x.dataset.sure){x.dataset.sure=1;x.textContent="本当に削除";return}try{await F.deleteDoc(m.ref);if(m.img)F.deleteDoc(F.doc(DB,"imgs",m.img)).catch(()=>{})}catch{say("削除できませんでした")}return}
  const r=e.target.closest("[data-r]");if(r){const room=rooms.find(z=>z.id===r.dataset.r);if(room)openChat({type:"dm",rid:room.id,other:room.members.find(u=>u!==me),title:roomName(room)})}
});
const roomName=r=>{const o=r.members.find(u=>u!==me);return (r.names&&r.names[o])||(r.titles&&r.titles[o]&&r.titles[o]+" の店主")||"お相手"};
function renderInbox(){
  const rd=getRead();
  $("cm").innerHTML=rooms.length?rooms.map(r=>{const n=r.lastBy!==me&&ms(r.lastAt)>(rd[r.id]||0);return`<li><button data-r="${esc(r.id)}"><b><span translate="no">${esc(roomName(r))}</span>${n?' <span class="new">新着</span>':""}</b><span>${esc(fmt(r.lastAt))}　<span translate="no">${esc(r.lastText||"")}</span></span></button></li>`}).join(""):
    '<li class="note2">まだメッセージはありません。店主が登録した看板の「店主にメッセージ」から、お店の人と直接やりとりできます。</li>';
}
function openDM(s){
  if(!needLogin())return;
  if(!s.by||s.by===me)return;
  const rid=roomId(me,s.by);
  openChat({type:"dm",rid,other:s.by,title:s.name+" の店主",spot:s.name});
}

// プロフィール
function editProfile(){
  if(!needLogin())return;
  $("pfN").value=profile.name||"";$("pfH").checked=hideMe();
  const sel=$("pfS");sel.length=1;spots.filter(s=>s.by===me).forEach(s=>sel.add(new Option(s.name,s.id)));sel.value=profile.shopId||"";
  $("pf").classList.add("open");setTimeout(()=>$("pfN").focus(),30);
}
$("pEdit").onclick=editProfile;$("pfX").onclick=()=>$("pf").classList.remove("open");
$("pf").addEventListener("submit",async e=>{
  e.preventDefault();const name=$("pfN").value.trim().slice(0,20);if(!name)return;
  const sid=$("pfS").value,sp=spots.find(s=>s.id===sid);
  const upd={name,shopId:sp?sp.id:"",shop:sp?sp.name.slice(0,60):""};
  const hide=$("pfH").checked;try{localStorage.setItem("jpyc-hide-online",hide?"1":"0")}catch{}
  try{await F.setDoc(F.doc(DB,"users",me),upd,{merge:true});profile={...profile,...upd};$("pf").classList.remove("open");showProfile();say("保存しました");
    if(hide){try{await F.deleteDoc(F.doc(DB,"presence",me))}catch{}}else beat()}catch(err){console.error(err);say("保存できませんでした")}
});

// 送信
// 入力欄：文字数に合わせて広がる・文字数表示・広げるボタン
const touchUI=matchMedia("(pointer:coarse)").matches;
if(touchUI)$("ctHint").textContent="改行はそのまま、送るときは「送信」";
function fitCt(){const t=$("ct");if($("cs").classList.contains("big"))return;t.style.height="auto";t.style.height=Math.min(t.scrollHeight+2,innerHeight*0.4)+"px";const n=[...t.value].length;$("ctN").textContent=n;$("ctN").className=n>450?"over":""}
$("ct").addEventListener("input",fitCt);
$("ctBig").onclick=()=>{const b=!$("cs").classList.contains("big");$("cs").classList.toggle("big",b);$("ctBig").textContent=b?"元の大きさに戻す":"入力欄を広げる";$("ctBig").setAttribute("aria-pressed",b);if(!b)fitCt();$("ct").focus()};
// PCは Enter で送信、スマホは Enter で改行（長文を書きやすく）
$("ct").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&!touchUI){e.preventDefault();$("cs").requestSubmit()}});
$("cs").addEventListener("submit",async e=>{
  e.preventDefault();if(!needLogin())return;const text=[...$("ct").value.trim()].slice(0,500).join("");const pim=view.type==="spot"?null:pendingImg;if(!text&&!pim)return;
  if(!profile.name){say("表示名を決めてください");editProfile();return}
  const msg={by:me,name:profile.name,shop:profile.shop||"",xh:profile.xh||"",xid:profile.xid||"",wa:profile.wa||"",text,at:F.serverTimestamp()};
  const imgRef=pim?F.doc(F.collection(DB,"imgs")):null;if(imgRef){msg.img=imgRef.id;imgCache.set(imgRef.id,Promise.resolve(pim.data))}
  const lastT=text?[...text].slice(0,60).join(""):"📷 画像";
  const btn=e.submitter||$("cs").querySelector("button[type=submit]");btn.disabled=true;
  try{
    const batch=F.writeBatch(DB);
    if(view.type==="dm"){
      const room={members:[me,view.other].sort(),lastAt:F.serverTimestamp(),lastText:lastT,lastBy:me,names:{[me]:profile.name}};
      if(view.spot)room.titles={[view.other]:view.spot.slice(0,60)};
      batch.set(F.doc(DB,"dms",view.rid),room,{merge:true});
    }
    if(view.type==="grp")batch.update(F.doc(DB,"groups",view.gid),{lastAt:F.serverTimestamp(),lastText:lastT,lastBy:me,["names."+me]:profile.name});
    if(pim){batch.set(F.doc(DB,"imgLimit",me),{at:F.serverTimestamp()});{const mm=pim.data.match(/^data:image\/(webp|jpeg);base64,(.+)$/);batch.set(imgRef,{by:me,at:F.serverTimestamp(),t:mm[1],b64:mm[2],w:pim.w,h:pim.h,sc:view.type==="dm"?"dm":view.type==="grp"?"grp":"chat",ref:view.type==="dm"?view.rid:view.type==="grp"?view.gid:""})}}
    batch.set(F.doc(msgCol(view)),msg);
    batch.set(F.doc(DB,"users",me),{last:F.serverTimestamp()},{merge:true});
    await batch.commit();$("ct").value="";clearImg();$("cs").classList.remove("big");$("ctBig").textContent="入力欄を広げる";fitCt();$("emo").classList.remove("open");$("emoB").setAttribute("aria-expanded",false);
    if(view.pending){delete view.pending;openChat(view)}
  }catch(err){console.error(err);say(err.code==="permission-denied"?(pim?"送信できませんでした（画像は1分に1枚までです）"+(pim?"［"+(err.code||"")+"］":""):"送信できませんでした（連続投稿は3秒あけてください）"):"送信できませんでした"+(pim?"［"+(err.code||err.message||"")+"］":""))}
  finally{btn.disabled=false}
});

// ---------- チャットの画像：ブラウザで小さくしてから送る（位置情報などは消える） ----------
let pendingImg=null;const imgCache=new Map();
async function shrinkImage(file){
  let bmp;try{bmp=await createImageBitmap(file,{imageOrientation:"from-image"})}catch{bmp=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=URL.createObjectURL(file)})}
  const W0=bmp.width,H0=bmp.height;let max=1000,q=.72,out;
  for(let k=0;k<6;k++){
    const r=Math.min(1,max/Math.max(W0,H0)),w=Math.max(1,Math.round(W0*r)),h=Math.max(1,Math.round(H0*r));
    const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,w,h);g.drawImage(bmp,0,0,w,h);
    let d=c.toDataURL("image/webp",q);if(!d.startsWith("data:image/webp"))d=c.toDataURL("image/jpeg",q);
    out={data:d,w,h};if(d.length<=250000)return out;
    if(q>.5)q-=.12;else max=Math.round(max*.8);
  }
  return out&&out.data.length<=300000?out:null;
}
function clearImg(){pendingImg=null;$("imgPv").hidden=true;$("imgF").value=""}
$("imgB").onclick=()=>{if(!needLogin())return;if(view.type==="spot"){say("画像は、みんなの広場・メッセージ・グループで貼れます");return}$("imgF").click()};
$("imgF").onchange=async()=>{
  const f=$("imgF").files[0];if(!f)return;if(!/^image\//.test(f.type)){say("画像ファイルを選んでください");return}
  say("画像を小さくしています…",2000);
  try{const r=await shrinkImage(f);if(!r){say("画像が大きすぎて小さくできませんでした");return}
    pendingImg=r;$("imgPvI").src=r.data;$("imgPvS").textContent=`${r.w}×${r.h}・${Math.round(r.data.length*.75/1024)}KB`;$("imgPv").hidden=false;$("ct").focus()}
  catch(e){console.error(e);say("この画像は読み込めませんでした")}
};
$("imgPvX").onclick=clearImg;
// 送った直後は、まだサーバーに届いていないことがあるので、少し待って何度か読み直す
async function fetchImg(id){
  for(let k=0;k<5;k++){
    try{const ref=F.doc(DB,"imgs",id);let d=null;try{d=await F.getDocFromCache(ref)}catch{}if(!d||!d.exists())d=await F.getDoc(ref);if(d.exists()){const x=d.data();if((x.t==="webp"||x.t==="jpeg")&&typeof x.b64==="string"&&/^[A-Za-z0-9+/=]+$/.test(x.b64))return `data:image/${x.t};base64,${x.b64}`;return null}}catch(e){if(e&&e.code==="permission-denied"&&k>=2)return null}
    await new Promise(r=>setTimeout(r,1200*(k+1)));
  }
  return null;
}
async function getImg(id){
  if(!imgCache.has(id))imgCache.set(id,fetchImg(id).then(v=>{if(!v)setTimeout(()=>imgCache.delete(id),30000);return v}));
  return imgCache.get(id);
}
function loadImgs(root){
  for(const b of root.querySelectorAll(".mimg[data-img]:not([data-ok])")){
    b.dataset.ok=1;getImg(b.dataset.img).then(src=>{if(!b.isConnected)return;b.innerHTML=src&&/^data:image\/(webp|jpeg);base64,/.test(src)?`<img src="${src}" alt="貼られた画像" loading="lazy">`:"<span>画像を表示できませんでした</span>";if(!src)b.disabled=true;
      const el=$("cm");if(el.scrollHeight-el.scrollTop-el.clientHeight<400)el.scrollTop=el.scrollHeight})}
}
let ivwId="";
$("cm").addEventListener("click",async e=>{const b=e.target.closest(".mimg[data-img]");if(!b||b.disabled)return;const src=await getImg(b.dataset.img);if(!src)return;ivwId=b.dataset.img;$("ivwI").src=src;$("ivwS").classList.add("open")});
$("ivwX").onclick=()=>$("ivwS").classList.remove("open");$("ivwS").addEventListener("click",e=>{if(e.target.id==="ivwS")$("ivwS").classList.remove("open")});
$("ivwR").onclick=()=>{$("ivwS").classList.remove("open");openContact();$("cqK").value="delete";$("cqT").value=`チャットの画像を確認してください（画像ID：${ivwId}）\n理由：`};

// 左上のロゴ：何があっても最初の画面に戻る（開いている画面・絞り込み・#や?も消す）
$("homeL").onclick=e=>{e.preventDefault();location.href=SITE_URL};
// ---------- このサイトをみんなに知らせる ----------
const SHARE_TXT=`JPYCが使えるお店がひと目でわかる地図「JPYCツカエルMAP」🗾
近くのお店さがし、「ツカエタ」でスタンプ集め、BOくんおみくじも。見るだけならログイン不要・無料です👇`;
const shText=()=>$("shT").value.trim();
function shLinks(){
  const t=shText(),u=SITE_URL;
  $("shX").href="https://x.com/intent/post?text="+encodeURIComponent(t+"\n#JPYC #JPYCツカエルMAP")+"&url="+encodeURIComponent(u);
  $("shLine").href="https://line.me/R/share?text="+encodeURIComponent(t+"\n"+u);
  $("shFb").href="https://www.facebook.com/sharer/sharer.php?u="+encodeURIComponent(u);
}
function openShare(){
  const lg=(window.I18N&&I18N.lang)||"ja";
  const TXT={en:"JPYC Map: find shops in Japan that accept JPYC, the yen stablecoin 🗾\nCollect stamps, draw a daily fortune with BO, and more. Free, no login needed to browse 👇",ko:"JPYC를 쓸 수 있는 일본의 가게를 한눈에 볼 수 있는 지도 ‘JPYC 맵’ 🗾\n내 주변 가게 찾기, ‘썼어요’로 스탬프 모으기, BO의 오미쿠지도. 보기만 할 때는 로그인 없이 무료예요 👇"};
  if(!$("shT").value||$("shT").dataset.en!==lg){$("shT").value=TXT[lg]||SHARE_TXT;$("shT").dataset.en=lg}
  shLinks();
  $("shNative").hidden=!navigator.share;$("shS").classList.add("open");
}
document.addEventListener("click",e=>{if(e.target.closest("[data-share]")){closeStamps();openShare()}});
$("shT").addEventListener("input",shLinks);
$("shNative").onclick=async()=>{try{await navigator.share({title:"JPYCツカエルMAP",text:shText(),url:SITE_URL})}catch{}};
$("shCp").onclick=async()=>{try{await navigator.clipboard.writeText(shText()+"\n"+SITE_URL);say("コピーしました。好きなところに貼ってください")}catch{say("コピーできませんでした")}};
// Instagramはリンク付きで投稿する仕組みがないので、紹介文をコピーしてからアプリ（サイト）を開く
$("shIg").onclick=async()=>{try{await navigator.clipboard.writeText(shText()+"\n"+SITE_URL)}catch{}
  say("紹介文とリンクをコピーしました。Instagramのストーリーズや投稿に貼ってください",5000);
  setTimeout(()=>window.open("https://www.instagram.com/","_blank","noopener"),600)};
$("shXb").onclick=()=>$("shS").classList.remove("open");$("shS").addEventListener("click",e=>{if(e.target.id==="shS")$("shS").classList.remove("open")});
$("shQD").addEventListener("toggle",async()=>{if(!$("shQD").open||$("shQR").firstChild)return;
  try{const q=await loadQR(),qr=q(0,"M");qr.addData(SITE_URL);qr.make();$("shQR").innerHTML=qr.createImgTag(8,8,"JPYCツカエルMAPのQRコード")}catch{$("shQR").textContent=SITE_URL}});

// ---------- スマホ：絞り込みはたたんでおき、お店の一覧をすぐ見せる ----------
const fltIds=LIST_FILTER_IDS;
// 絞り込み中のときは、何で絞っているかを言葉で見せて、すぐ解除できるようにする
function fltCount(){const on=fltIds.filter(i=>$(i).value);$("fltN").textContent=on.length;$("fltN").hidden=!on.length;
  const lab=i=>{const el=$(i);if(i==="fq")return"「"+el.value+"」";if(i==="fm"){const c=MCHIPS.find(x=>x[0]===el.value);if(c)return c[1]+" "+c[2]}const o=el.options&&el.options[el.selectedIndex];return o?o.textContent:el.value};
  const box=$("fltOn");box.hidden=!on.length;
  box.innerHTML=on.length?`<span>絞り込み中：</span>${on.map(i=>`<b translate="${i==="fq"?"no":"yes"}">${esc(lab(i))}</b>`).join("")}<button type="button" id="fltClr">解除して全部見る</button>`:""}
document.addEventListener("click",e=>{if(e.target.closest("#fltClr")){fltIds.forEach(i=>{$(i).value=""});$("fm").dispatchEvent(new Event("input"));fltCount();say("すべてのお店を表示しています",2000)}});
function setFlt(open){document.querySelector(".side").classList.toggle("fltOpen",open);$("fltT").setAttribute("aria-expanded",open)}
$("fltT").onclick=()=>setFlt(!document.querySelector(".side").classList.contains("fltOpen"));
$("nearQ").onclick=()=>$("nearB").click();
new MutationObserver(()=>$("nearQ").classList.toggle("on",$("nearB").classList.contains("on"))).observe($("nearB"),{attributes:true,attributeFilter:["class"]});
fltIds.forEach(i=>{$(i).addEventListener("input",fltCount);$(i).addEventListener("change",fltCount)});
$("cats").addEventListener("click",()=>setTimeout(fltCount,0));
fltCount();if(fltIds.some(i=>$(i).value))setFlt(true);

// どの画面にも右上に「×」（下の「やめる」「閉じる」まで行かなくても閉じられる）
for(const sh of document.querySelectorAll(".sheet")){
  const card=sh.querySelector(".card");if(!card||card.querySelector(".shX"))continue;
  const x=document.createElement("button");x.type="button";x.className="shX";x.setAttribute("aria-label","閉じる");x.title="閉じる（保存しません）";x.textContent="×";
  x.onclick=()=>{const c=[...card.querySelectorAll("button")].find(b=>b!==x&&/^(やめる|閉じる|今回はなし|はじめる)$/.test(b.textContent.trim()));if(c)c.click();else sh.classList.remove("open")};
  card.prepend(x);
}
// 絵文字
const EMO={
  "よく使う":"😀 😂 🥰 😍 🤩 😎 🙏 👍 👏 🙌 💪 🎉 ✨ 🔥 💯 ❤️ 🥺 😭 😅 🤔 👀 ✅ ⭐ 🌸",
  "お金・お店":"💴 💰 🪙 💳 🧾 🏪 🏬 🛒 🛍️ 🎁 📱 🔗 📍 🗾 🏷️ 💹 📈 🤝 🆗 🆕 🉐 🈁 ㊗️ 🎊",
  "食べ物":"☕ 🍵 🍺 🍶 🍷 🍰 🍩 🍞 🍙 🍣 🍜 🍛 🍕 🍔 🍦 🍓 🍎 🍡 🥟 🍱 🍤 🥗 🧋 🍫",
  "あいさつ":"👋 🙇 🙆 🙅 💁 🤗 😊 😉 😆 🥳 😴 🫶 👌 ✌️ ☝️ 🤞 🫡 💬 📣 🔔 🌞 🌙 🌈 ☔"
};
let emoTab="よく使う";
function drawEmo(){
  $("emoT").innerHTML=Object.keys(EMO).map(k=>`<button type="button" data-et="${k}" class="${k===emoTab?"on":""}">${k}</button>`).join("");
  $("emoG").innerHTML=EMO[emoTab].split(" ").map(e=>`<button type="button" data-e="${e}" aria-label="${e}">${e}</button>`).join("");
}
$("emoB").onclick=()=>{const o=!$("emo").classList.contains("open");$("emo").classList.toggle("open",o);$("emoB").setAttribute("aria-expanded",o);if(o)drawEmo()};
$("emo").addEventListener("click",e=>{
  const t=e.target.closest("[data-et]");if(t){emoTab=t.dataset.et;drawEmo();return}
  const b=e.target.closest("[data-e]");if(!b)return;
  const ta=$("ct"),st=ta.selectionStart??ta.value.length,en=ta.selectionEnd??ta.value.length,v=b.dataset.e;
  if(ta.value.length+v.length>500)return;
  ta.value=ta.value.slice(0,st)+v+ta.value.slice(en);const p=st+v.length;ta.setSelectionRange(p,p);ta.focus();ta.dispatchEvent(new Event("input"));
});

// ---- 看板のリンク（#spot-ID）
let hashDone=false;
let areaDone=false,tipOpened=false;
function fillAreaNav(){
  const nav=$("areaNav");if(!nav||!spots.length)return;
  const parts=[];
  PREFS.forEach((p,i)=>{if(spots.some(s=>+s.pref===i+1))parts.push(`<a href="/area/${AREA_SLUG[i]}">${esc(p==="北海道"?p:p.replace(/[都府県]$/,""))}</a>`)});
  parts.push(`<a href="/area/online">ネット</a>`);
  nav.innerHTML=`<b>エリアから探す</b>${parts.join("")}`;
}
function applyAreaQuery(){
  const q=new URLSearchParams(location.search);
  if(q.get("tip")==="1"&&!tipOpened){tipOpened=true;setTimeout(openTip,400)}
  const slug=(q.get("area")||"").toLowerCase();
  if(!slug||areaDone||!spotsLoaded)return;
  if(slug==="online"||slug==="net"){areaDone=true;setNetMode(true);openList();say("オンラインのお店を表示しています");return}
  const i=AREA_SLUG.indexOf(slug);if(i<0){areaDone=true;return}
  areaDone=true;if(netMode)setNetMode(false);
  $("fp").value=String(i+1);render();openList();try{fltCount()}catch{}
  const ps=spots.filter(x=>+x.pref===i+1&&x.lat&&x.lng&&!stOn(x));
  if(ps.length){try{map.fitBounds(L.latLngBounds(ps.map(x=>[x.lat,x.lng])).pad(.25),{maxZoom:12})}catch{}}
  else geocode(PREFS[i]).then(g=>{if(g)map.flyTo([g.lat,g.lng],9,{duration:.6})});
  say(`${PREFS[i]}のお店を表示しています`);
}
function openFromHash(){
  try{applyAreaQuery()}catch{}
  if(hashDone)return;
  if(/^#stamps?$/.test(location.hash)){hashDone=true;openStamps();return}
  const pm=location.hash.match(/^#pref-(\d{1,2})$/);
  if(pm){const n=+pm[1];if(n<1||n>47){hashDone=true;return}if(!spots.length)return;hashDone=true;const ps=spots.filter(x=>+x.pref===n);
    if(ps.length)map.fitBounds(L.latLngBounds(ps.map(x=>[x.lat,x.lng])).pad(.3),{maxZoom:14});else geocode(PREFS[n-1]).then(g=>{if(g)map.flyTo([g.lat,g.lng],9,{duration:.8})});
    say(`${PREFS[n-1]}：${ps.length}か所`);return}
  const m=location.hash.match(/^#(spot|claim)-(.+)$/);if(!m){hashDone=true;return}
  const s=spots.find(x=>x.id===decodeURIComponent(m[2]));if(!s)return;hashDone=true;
  revealMk(s,mk=>{map.setView(mk.getLatLng(),17);mk.openPopup();if(m[1]==="claim")setTimeout(()=>claimFromLink(s,"spot"),400)});
}
window.addEventListener("hashchange",()=>{hashDone=false;openFromHash()});

// ---- 現在地へ移動（地図のボタン）
function showMe(lat,lng){if(meMarker)map.removeLayer(meMarker);meMarker=L.marker([lat,lng],{icon:L.divIcon({className:"",html:'<div class="me-dot"></div>',iconSize:[18,18]}),interactive:false,zIndexOffset:900}).addTo(map)}
function getHere(){return new Promise((ok,ng)=>{if(!navigator.geolocation){ng({code:0});return}navigator.geolocation.getCurrentPosition(p=>ok({lat:p.coords.latitude,lng:p.coords.longitude}),ng,{enableHighAccuracy:true,timeout:15000,maximumAge:30000})})}
const geoErr=err=>say(err&&err.code===1?"現在地の利用が許可されていません（ブラウザの設定で許可してください）":navigator.geolocation?"現在地を取得できませんでした":"この端末では現在地を使えません",5000);
async function goHere(){
  const b=$("locB");b.classList.add("busy");
  try{const h=await getHere();showMe(h.lat,h.lng);map.flyTo([h.lat,h.lng],16,{duration:.8})}catch(err){geoErr(err)}finally{b.classList.remove("busy")}
}

// ---- 近くのお店（現在地から近い順）
function geoMsg(err){if(!navigator.geolocation||(err&&err.code===0))return "この端末では現在地を使えません";if(err&&err.code===1)return "現在地の利用が許可されていません。ブラウザの設定で許可してください";if(err&&err.code===3)return "現在地の取得が時間切れになりました。もう一度お試しください";return "現在地を取得できませんでした"}
function nearUI(on){$("nearB").classList.toggle("on",!!on);$("nearQ").textContent=on?"📍 近い順で表示中":"📍 現在地から近い順";const bar=$("nearBar");if(bar)bar.hidden=!on}
function clearNear(){nearFrom=null;nearUI(false);if(meMarker){map.removeLayer(meMarker);meMarker=null}render();say("近い順を解除しました",2000)}
function fitNear(){if(!nearFrom)return;
  const ranked=spots.filter(s=>s.lat&&s.lng&&!stOn(s)).map(s=>[s,distM(nearFrom,s)]).sort((a,b)=>a[1]-b[1]);
  const pick=ranked.filter((x,i)=>i<1||(i<6&&x[1]<15000)).slice(0,6);
  const pts=[[nearFrom.lat,nearFrom.lng],...pick.map(([s])=>[s.lat,s.lng])];
  const mob=innerWidth<=600;
  try{map.fitBounds(L.latLngBounds(pts).pad(.15),{maxZoom:15,paddingTopLeft:[24,mob?70:40],paddingBottomRight:[24,mob?30:40]})}catch{map.setView([nearFrom.lat,nearFrom.lng],14)}}
function startNear(){
  if(!navigator.geolocation){say(geoMsg({code:0}));return}
  $("nearQ").textContent="現在地を確認中…";
  navigator.geolocation.getCurrentPosition(p=>{
    nearFrom={lat:p.coords.latitude,lng:p.coords.longitude};freshMode="";
    nearUI(true);showMe(nearFrom.lat,nearFrom.lng);
    openList();$("fp").value="";render();
    setTimeout(fitNear,innerWidth<=600?280:40);
    const n=spots.filter(s=>distM(nearFrom,s)<3000).length;
    if(n)say(`3km以内に ${n} か所あります`);else{beAt=Date.now();emptyAreaHelp(nearFrom,"3km以内には、まだお店がないみたい…")}
  },err=>{nearUI(!!nearFrom);say(geoMsg(err),5000)},{enableHighAccuracy:true,timeout:15000,maximumAge:60000});
}
$("nearB").onclick=()=>{if(nearFrom){fitNear();return}startNear()};
$("nearClr").onclick=clearNear;$("nearRec").onclick=()=>{if(nearFrom){showMe(nearFrom.lat,nearFrom.lng);fitNear()}};
function freshUI(){const pool=netMode?onlineList:spots;const nn=pool.filter(isNew).length,un=pool.filter(s=>okTime(s)>0).length;const a=$("frNew"),b=$("frUsed");if(!a||!b)return;a.textContent=nn?`🆕 新着 ${nn}`:"🆕 新着";b.textContent=un?`✅ 最近使われた ${un}`:"✅ 最近使われた";a.classList.toggle("on",freshMode==="new");b.classList.toggle("on",freshMode==="used");a.setAttribute("aria-pressed",String(freshMode==="new"));b.setAttribute("aria-pressed",String(freshMode==="used"));try{chainUI()}catch{}
  if(!netMode)return;document.querySelectorAll("#chRow [data-ch]").forEach(btn=>{const n=btn.querySelector("i");if(n&&btn.dataset.ch)n.textContent=onlineList.length?" "+onlineList.filter(s=>(s.payNet||[]).includes(btn.dataset.ch)).length:""})}
$("fresh").addEventListener("click",e=>{const b=e.target.closest("[data-fr]");if(!b)return;freshMode=freshMode===b.dataset.fr?"":b.dataset.fr;openList();render()});

// ---- 通報
let rpSpot=null;
function openReport(s,mode){
  if(!needLogin())return;
  rpSpot=s;const fix=mode==="fix";
  $("rpN").textContent=fix?`「${s.name}」の情報を直す点を、管理者に知らせます。`:`「${s.name}」について管理者に知らせます。`;
  $("rpM").value="";$("rpT").textContent=fix?"情報の修正":"通報";
  const sub=$("rpF").querySelector('button[type="submit"]');if(sub)sub.textContent=fix?"送信する":"通報する";
  $("rpF").querySelectorAll('input[name="rr"]').forEach(r=>{r.checked=r.value===(fix?"wrong":"closed")});
  $("rpS").classList.add("open");map.closePopup();
  if(fix)setTimeout(()=>$("rpM").focus(),60);
}
$("rpX").onclick=()=>$("rpS").classList.remove("open");
$("rpS").addEventListener("click",e=>{if(e.target.id==="rpS")$("rpS").classList.remove("open")});
$("rpF").addEventListener("submit",async e=>{
  e.preventDefault();if(!rpSpot)return;
  const reason=(new FormData($("rpF"))).get("rr")||"other";
  try{
    await F.setDoc(F.doc(DB,"reports",rpSpot.id+"__"+me),{spot:rpSpot.id,spotName:rpSpot.name.slice(0,60),reason,note:[...$("rpM").value.trim()].slice(0,200).join(""),by:me,byName:idLabel(profile).slice(0,40),at:F.serverTimestamp()});
    $("rpS").classList.remove("open");say("通報しました。ありがとうございます");
  }catch(err){console.error(err);say(err.code==="permission-denied"?"この看板はすでに通報済みです":"通報できませんでした")}
});
// 管理者：通報一覧
let reports=[],unsubRep=null;
const RR={closed:"閉店・使えない",wrong:"情報がまちがい",abuse:"いたずら・不適切",other:"その他",review:"💬 口コミの通報"};
let contacts=[],unsubCq=null,tips=[],unsubTp=null,claims=[],unsubCl=null,sbtClaims=[],unsubSbt=null;
const CQK={fix:"訂正",delete:"削除の依頼",bug:"不具合",other:"そのほか"};
function repBadge(){setTimeout(()=>{try{owShow()}catch{}},0);const sbtN=sbtClaims.filter(c=>!c.sent).length;const n=reports.length+contacts.length+tips.length+claims.length+sbtN;$("rBadge").textContent=n?" "+n:"";
  const el=$("adAlert");if(!admin||!n){el.hidden=true;return}
  const parts=[claims.length?`🏪オーナー申請 ${claims.length}件`:"",tips.length?`💡情報提供 ${tips.length}件`:"",sbtN?`🐸記念SBT ${sbtN}件`:"",contacts.length?`✉️お問い合わせ ${contacts.length}件`:"",reports.length?`🚩通報 ${reports.length}件`:""].filter(Boolean);
  el.innerHTML=`<b>運営へ</b><span>${parts.join("・")}</span><i>確認する ›</i>`;el.hidden=false}
let adSeen=null;// 起動後に新しく届いたものだけ知らせる
function adNotify(kind,docs){if(adSeen===null)return;const fresh=docs.filter(d=>!adSeen.has(kind+d.id));fresh.forEach(d=>adSeen.add(kind+d.id));
  if(!fresh.length)return;const d=fresh[0];
  say(kind==="cl"?`🏪 オーナー申請が届きました：${d.spotName||""}`:kind==="tip"?`💡 情報提供が届きました：${d.name||""}`:kind==="sbt"?"🐸 記念SBTの申請が届きました":kind==="cq"?"✉️ お問い合わせが届きました":"🚩 通報が届きました",6000);
  const el=$("adAlert");el.classList.remove("pulse");void el.offsetWidth;el.classList.add("pulse")}
function adInit(){if(adSeen!==null)return;setTimeout(()=>{adSeen=new Set([...claims.map(d=>"cl"+d.id),...tips.map(d=>"tip"+d.id),...contacts.map(d=>"cq"+d.id),...reports.map(d=>"rep"+d.id),...sbtClaims.filter(c=>!c.sent).map(d=>"sbt"+d.id)])},4000)}
function watchReports(){
  if(unsubRep){unsubRep();unsubRep=null}if(unsubCq){unsubCq();unsubCq=null}if(unsubTp){unsubTp();unsubTp=null}if(unsubCl){unsubCl();unsubCl=null}if(unsubSbt){unsubSbt();unsubSbt=null}reports=[];contacts=[];tips=[];claims=[];sbtClaims=[];$("tRep").hidden=!admin;$("rBadge").textContent="";
  if(!admin){$("adAlert").hidden=true;return}adSeen=null;adInit();
  unsubRep=F.onSnapshot(F.query(F.collection(DB,"reports"),F.orderBy("at","desc"),F.limit(200)),snap=>{
    reports=snap.docs.map(d=>({id:d.id,ref:d.ref,...d.data({serverTimestamps:"estimate"})}));repBadge();adNotify("rep",reports);
    if(view.type==="reports")renderReports();
  },e=>console.error(e));
  unsubTp=F.onSnapshot(F.query(F.collection(DB,"tips"),F.orderBy("at","desc"),F.limit(200)),snap=>{
    tips=snap.docs.map(d=>({id:d.id,ref:d.ref,...d.data({serverTimestamps:"estimate"})}));repBadge();adNotify("tip",tips);
    if(view.type==="reports")renderReports();
  },e=>console.error(e));
  unsubCl=F.onSnapshot(F.query(F.collection(DB,"claims"),F.orderBy("at","desc"),F.limit(100)),snap=>{
    claims=snap.docs.map(d=>({id:d.id,ref:d.ref,...d.data({serverTimestamps:"estimate"})}));repBadge();adNotify("cl",claims);
    if(view.type==="reports")renderReports();
  },e=>console.error(e));
  unsubCq=F.onSnapshot(F.query(F.collection(DB,"contact"),F.orderBy("at","desc"),F.limit(200)),snap=>{
    contacts=snap.docs.map(d=>({id:d.id,ref:d.ref,...d.data({serverTimestamps:"estimate"})}));repBadge();adNotify("cq",contacts);
    if(view.type==="reports")renderReports();
  },e=>console.error(e));
  unsubSbt=F.onSnapshot(F.query(F.collection(DB,"sbt"),F.orderBy("at","desc"),F.limit(300)),snap=>{
    sbtClaims=snap.docs.map(d=>{const x=d.data({serverTimestamps:"estimate"});return{id:d.id,ref:d.ref,tier:x.tier||"",address:x.address||"",stamps:+x.stamps||0,nick:x.nick||"",xh:x.xh||"",by:x.by||"",at:x.at,sent:x.sent===true,quantity:+x.quantity||1}});
    repBadge();adNotify("sbt",sbtClaims.filter(c=>!c.sent));
    if(view.type==="reports")renderReports();
  },e=>console.error(e));
}
// 管理のまとめ：新着・長く確認されていない看板・バックアップ
let adminBk=null,adminBkAt=0;
async function loadBackupInfo(){if(Date.now()-adminBkAt<300000)return;adminBkAt=Date.now();
  try{adminBk=await fetch(window.X_LOGIN_URL.replace(/\/$/,"")+"/backup/last",{cache:"no-store"}).then(r=>r.json())}catch{adminBk=null}
  if(view.type==="reports")renderReports()}
function adminSummary(){
  const now=Date.now(),DAY=864e5;
  const ns=spots.filter(s=>now-s.at<7*DAY).sort((a,b)=>b.at-a.at),nn=onlineList.filter(o=>now-o.at<7*DAY).sort((a,b)=>b.at-a.at);
  const stale=spots.filter(s=>now-lastChk(s)[0]>90*DAY).sort((a,b)=>lastChk(a)[0]-lastChk(b)[0]);
  const bk=adminBk&&adminBk.day?`${esc(adminBk.day)} ${esc(hm(adminBk.at))}（看板 ${adminBk.counts.spots}・ネット ${adminBk.counts.online}・広場 ${adminBk.counts.chat}・ユーザー ${adminBk.counts.users}）`:"確認中…";
  const sp=x=>`<button type="button" class="lnk" data-av="${esc(x.id)}" translate="no">${esc(x.name)}</button>`;
  const on=x=>`<button type="button" class="lnk" data-an="${esc(x.id)}" translate="no">${esc(x.name)}</button>`;
  return `<li class="adm"><b>まとめ</b>
    <dl><dt>登録</dt><dd>看板 ${spots.length}・ネットショップ ${onlineList.length}</dd>
    <dt>新着（7日）</dt><dd>${ns.length+nn.length?[...ns.map(sp),...nn.map(on)].join("　"):"なし"}</dd>
    <dt>確認が古い（90日以上「ツカエタ」なし）</dt><dd>${stale.length?stale.slice(0,20).map(sp).join("　"):"なし"}</dd>
    <dt>最新のバックアップ</dt><dd>${bk}</dd></dl></li>`;
}
// 管理画面：通報された口コミの中身を見せる
async function fillRvAdm(){for(const el of document.querySelectorAll("[data-rvq]")){if(el.dataset.done)continue;el.dataset.done="1";const [sp,rv]=el.dataset.rvq.split("|");
  try{const d=DEMO?null:await F.getDoc(F.doc(DB,"spots",sp,"reviews",rv));const r=d&&d.exists()?d.data():(rvCache.get(sp)||[]).find(x=>x.id===rv);
    el.innerHTML=r?`<b translate="no">${esc(r.name||"")}</b>：${(r.tags||[]).filter(k=>RV[k]).map(k=>esc(RV[k][1]+" "+RV[k][2])).join("・")}${r.text?`<br><span translate="no">「${esc(r.text)}」</span>`:""}`:"（口コミはもう削除されています）"}catch{el.textContent="（口コミを読み込めませんでした）"}}}
function sbtCsvText(rows){
  const lines=["address,quantity"],seen=new Set();
  for(const r of rows){const a=sbtNorm(r.address);if(!a||seen.has(a))continue;seen.add(a);const q=Math.floor(+r.quantity);lines.push(a+","+(q>=1&&q<=100?q:1))}
  return lines.join("\n")+"\n";
}
function sbtDownload(tier){
  const rows=sbtClaims.filter(c=>c.tier===tier&&!c.sent);
  if(!rows.length){say("未配布の申請はありません");return}
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([sbtCsvText(rows)],{type:"text/csv"}));a.download=`jpyc-sbt-${tier}.csv`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);
}
async function sbtMarkSent(tier){
  const rows=sbtClaims.filter(c=>c.tier===tier&&!c.sent),name=(SBT_TIERS.find(t=>t[0]===tier)||[])[1]||tier;
  if(!rows.length){say("未配布の申請はありません");return}
  if(!confirm(`${name}の未配布 ${rows.length}件を配布済みにします。Thirdwebで送り終えてから押してください。`))return;
  if(DEMO||!F){rows.forEach(r=>{r.sent=true;r.sentAt=Date.now()});renderReports();repBadge();say("配布済みにしました（見本）");return}
  try{for(let i=0;i<rows.length;i+=400){const batch=F.writeBatch(DB);rows.slice(i,i+400).forEach(r=>batch.update(r.ref,{sent:true,sentAt:F.serverTimestamp()}));await batch.commit()}say("配布済みにしました。「𝕏 配布完了を投稿する」から、みんなに知らせられます",5000)}
  catch(err){console.error(err);say("配布済みにできませんでした")}
}
async function sbtDrop(id){
  const c=sbtClaims.find(x=>x.id===id);if(!c||!confirm("この申請を取り消しますか？（まだ配布していないものだけ消してください）"))return;
  if(DEMO||!F||!c.ref){sbtClaims=sbtClaims.filter(x=>x.id!==id);renderReports();repBadge();say("取り消しました（見本）");return}
  try{await F.deleteDoc(c.ref);say("取り消しました")}catch{say("取り消せませんでした")}
}
// 配布完了をXに投稿（直近7日に配布済みにした分を、階級ごとに数える。アドレスや名前は載せない）
function sbtPostText(){
  const wk=Date.now()-7*864e5,recent=sbtClaims.filter(c=>c.sent&&ms(c.sentAt)>=wk);
  const base=recent.length?recent:sbtClaims.filter(c=>c.sent);
  const parts=SBT_TIERS.map(([id,name])=>{const n=base.filter(c=>c.tier===id).length;return n?`${name} ${n}件`:""}).filter(Boolean);
  return `🐸 JPYCツカエルMAPの記念SBTを配布しました！\n${parts.length?"（"+parts.join("・")+"）\n":""}\n記念SBTを申請されたみなさんへ\nお待たせしました！配布が完了しました。\nお店で「ツカエタ」を押してくれて、ありがとうございます🙏\nPolygonのウォレットで届いているか見てみてね。\n\n次の階級も、JPYCが使えるお店をめぐって集めよう🤝\n#JPYC #ツカエルMAP`;
}
function sbtAdminHtml(){
  const short=a=>a&&a.length>12?a.slice(0,6)+"…"+a.slice(-4):(a||"");
  const pending=sbtClaims.filter(c=>!c.sent),sentN=sbtClaims.length-pending.length;
  const rows=SBT_TIERS.map(([id,name])=>{const n=pending.filter(c=>c.tier===id).length,d=sbtClaims.filter(c=>c.sent&&c.tier===id).length;return `<div class="sbtRow"><b>${esc(name)}</b><span>未配布 ${n}</span><span class="sbtDone">配布済み ${d}</span><span class="sbtBtns"><button type="button" data-sbtcsv="${id}">CSV</button><button type="button" data-sbtsent="${id}">配布済みにする</button></span></div>`}).join("");
  const list=pending.slice(0,30).map(c=>{const name=(SBT_TIERS.find(t=>t[0]===c.tier)||[])[1]||c.tier;return `<li><b>${esc(name)}</b> <code translate="no" title="${esc(c.address)}">${esc(short(c.address))}</code>${c.nick?` <span translate="no">${esc(c.nick)}</span>`:""}${c.xh?` <a href="https://x.com/${encodeURIComponent(c.xh)}" target="_blank" rel="noopener">@${esc(c.xh)}</a>`:""} <small>ツカエタ ${+c.stamps||0}・${esc(fmt(c.at))}</small> <button type="button" data-sbtdel="${esc(c.id)}">取り消す</button></li>`}).join("");
  return `<li class="sbtAd"><b>🐸 記念SBTの申請</b>${sentN?`<a class="sbtGo sbtX" href="https://x.com/intent/post?text=${encodeURIComponent(sbtPostText())}&url=${encodeURIComponent("https://jpyc-map.pages.dev/")}" target="_blank" rel="noopener noreferrer">𝕏 配布完了を投稿する</a>`:""}<a class="sbtGo" href="${esc(SBT_AIRDROP_URL)}" target="_blank" rel="noopener noreferrer">🎁 Thirdweb 配布ページを開く</a><p class="sbtCheat">Token ID：0 ブロンズ ／ 1 シルバー ／ 2 ゴールド ／ 3 プラチナ ／ 4 ダイヤモンド ／ 5 レインボー（CSV出力 → 該当Token → Airdropで一括配布）</p><p class="small">Thirdwebの一括配布に、このCSVをそのまま渡せます（1行目は address,quantity）。未配布のアドレスだけが入っています。送り終えてから「配布済みにする」を押してください。</p>${rows}${list?`<ul class="sbtPending">${list}</ul>`:`<p class="small">未配布の申請はありません。</p>`}${pending.length>30?`<p class="small">ほか${pending.length-30}件はCSVに入っています。</p>`:""}<p class="small">配布済み ${sentN}件</p></li>`;
}
let linkRun=false,linkResults=[],linkDone=0,linkTotal=0,linkErr="";
const DEMO_LINK_ROWS=[
  {id:"d1",name:"サンプル珈琲店",kind:"spot",field:"url",url:"https://example.com/sample-cafe",status:"ok",code:200},
  {id:"d8",name:"デモ書店",kind:"spot",field:"url",url:"https://example.invalid/demo-books",status:"broken",code:404},
  {id:"o2",name:"見本デジタル素材店（架空）",kind:"online",field:"url",url:"https://example.org/assets",status:"warn",code:403},
];
function reviewBasis(s){const confirmed=Math.max(okTime(s),+s.ck||0),at=s.at?ms(s.at):0;return confirmed||at}
function reviewStale(s,now=Date.now()){const t=reviewBasis(s);return !t||now-t>60*86400000}
function linkReason(r){
  if(r.status==="warn")return "要目視確認（アクセス制限・タイムアウト）";
  if(r.code===404||r.code===410)return "リンク切れ（"+r.code+"）";
  return "リンク切れ（届かない）";
}
function linkSummary(){const s={ok:0,broken:0,warn:0};linkResults.forEach(r=>{if(s[r.status]!=null)s[r.status]++});return s}
function linkOpenBtns(kind,id){
  const open=kind==="online"?`data-an="${esc(id)}"`:`data-av="${esc(id)}"`;
  const edit=kind==="online"?`data-nedit="${esc(id)}"`:`data-ledit="${esc(id)}"`;
  return `<div class="row"><button type="button" ${open}>この店を開く</button><button type="button" ${edit}>編集</button></div>`;
}
function linkAdminHtml(){
  const sum=linkSummary();
  const prog=linkRun?(linkTotal?`チェック中… ${linkDone} / ${linkTotal}`:"チェック中…"):(linkResults.length?`正常 ${sum.ok}件 / リンク切れ ${sum.broken}件 / 要目視確認 ${sum.warn}件`:"");
  const bad=linkResults.filter(r=>r.status!=="ok").map(r=>`<div class="linkItem ${r.status}"><b translate="no">${esc(r.name)}</b><span>${linkReason(r)}</span><small><span>${r.field==="xa"?"X":r.field==="ig"?"Instagram":"サイト"}</span> <span translate="no">${esc(r.url)}</span></small>${linkOpenBtns(r.kind,r.id)}</div>`).join("");
  const seen=new Set(linkResults.filter(r=>r.status==="broken").map(r=>r.kind+":"+r.id));
  const stale=[];
  for(const s of spots){if(reviewStale(s)&&!seen.has("spot:"+s.id))stale.push({s,kind:"spot"})}
  try{for(const o of onlineList){if(reviewStale(o)&&!seen.has("online:"+o.id))stale.push({s:o,kind:"online"})}}catch{}
  const staleHtml=stale.slice(0,30).map(({s,kind})=>`<div class="linkItem stale"><b translate="no">${esc(s.name)}</b><span>60日以上、確認も更新もありません</span>${linkOpenBtns(kind,s.id)}</div>`).join("");
  const more=stale.length>30?`<p class="hint small">ほか${stale.length-30}件</p>`:"";
  const empty=!linkRun&&!bad&&!stale.length?`<p class="hint small">要確認の店はありません。</p>`:"";
  const note=DEMO&&linkResults.length?`<p class="hint small">見本の結果です（保存はされません）。</p>`:"";
  return `<li class="linkAd"><b>🔍 鮮度・リンク切れチェック（要確認リスト）</b><p class="hint small">お店のサイトとSNSを、掲載中のURLだけまとめて確かめます。403やタイムアウトは、切れたとはみなしません。</p><div class="row"><button type="button" data-linkcheck${linkRun?" disabled":""}>${linkRun?"チェック中…":"URLリンク切れを一括チェック"}</button></div>${prog?`<p class="linkProg">${prog}</p>`:""}${linkErr?`<p class="err">${esc(linkErr)}</p>`:""}${note}${bad}${staleHtml}${more}${empty}</li>`;
}
async function runLinkCheck(){
  if(linkRun)return;
  linkRun=true;linkErr="";linkResults=[];linkDone=0;linkTotal=0;renderReports();
  try{
    if(DEMO){
      linkTotal=DEMO_LINK_ROWS.length;
      for(let i=0;i<DEMO_LINK_ROWS.length;i++){
        linkDone=i;renderReports();
        await new Promise(r=>setTimeout(r,30));
        linkResults.push(DEMO_LINK_ROWS[i]);linkDone=i+1;
      }
    }else{
      let token="";
      try{if(curUser)token=await curUser.getIdToken()}catch{}
      if(!token)throw new Error("auth");
      let offset=0;
      for(let page=0;page<20;page++){
        const res=await fetch("/api/check-links?offset="+offset+"&limit=20",{headers:{authorization:"Bearer "+token}});
        const j=await res.json().catch(()=>null);
        if(res.status===401||res.status===403)throw new Error("auth");
        if(!res.ok||!j||!j.ok)throw new Error("check");
        linkTotal=j.total|0;
        linkResults.push(...(j.results||[]));
        linkDone=Math.min(linkTotal,offset+(j.results||[]).length);
        renderReports();
        if(j.next==null)break;
        offset=j.next;
      }
    }
  }catch(e){linkErr=e&&e.message==="auth"?"運営のアカウントでログインしてから、もう一度お試しください。":"リンクを確認できませんでした。時間をおいてもう一度お試しください。"}
  linkRun=false;renderReports();
}
function renderReports(){setTimeout(fillRvAdm,0);
  loadBackupInfo();
  const cq=contacts.map((c,i)=>`<li><b>📩 お問い合わせ（${esc(CQK[c.kind]||c.kind)}）</b><span translate="no">${esc(c.text)}</span>${c.reply?`<br>返信先：<span translate="no">${esc(c.reply)}</span>`:""}<br><small>${esc(c.byName||"")} ・ ${esc(fmt(c.at))}</small>
    <div class="row"><button data-cqok="${i}">片付ける</button></div></li>`).join("");
  const tp=tips.map((t,i)=>`<li><b>💡 お店の情報提供：<span translate="no">${esc(t.name||"（URLだけ）")}</span></b>${t.place?`場所：<span translate="no">${esc(t.place)}</span>`:""}${t.fetched?`<br><span class="tpF" translate="no">📄 ${esc(t.fetched)}</span>`:""}${t.note?`<br><span translate="no">${esc(t.note)}</span>`:""}${t.url?`<br><a href="${esc(t.url)}" target="_blank" rel="noopener nofollow" translate="no">${esc(t.url)}</a>`:""}<br><small>${esc(fmt(t.at))}${spots.some(s=>norm(s.name)===norm(t.name))?" ・ ⚠ 同じ名前の看板があります":""}</small>
    <p class="small">👤 提供：${t.byUid?`<span translate="no">${esc(t.byName||"（表示名なし）")}${t.byXh?` <a href="https://x.com/${encodeURIComponent(t.byXh)}" target="_blank" rel="noopener">@${esc(t.byXh)}</a>`:""}</span>`:"ログインなし"}</p>
    <p class="small">どちらに載せるか選んで、内容を確かめてから登録してください。登録すると、この情報提供は自動で片付きます。</p>
    <div class="row"><button data-tpreg="${i}">📍 地図のお店で登録</button><button data-tpnet="${i}">🛍️ ネットショップで登録</button></div><div class="row"><button data-tpok="${i}">登録せずに片付ける</button></div></li>`).join("");
  const cl=claims.map((c,i)=>{const s=c.kind==="online"?onlineList.find(x=>x.id===c.spot):spots.find(x=>x.id===c.spot);return `<li><b>🏪 オーナー申請${c.kind==="online"?"（ネットのお店）":""}：<span translate="no">${esc(c.spotName||"")}</span></b>申請した人：<span translate="no">${esc(c.name||"")}</span>${s?`（いまの持ち主：<span translate="no">${esc(s.by===c.by?"申請者本人":"別の人")}</span>）`:"（看板は削除済み）"}
    <br>確認の言葉：<code translate="no">${esc(c.code||"")}</code><br><a href="${esc(c.proof||"")}" target="_blank" rel="noopener nofollow" translate="no">${esc(c.proof||"")}</a><br><small>${esc(fmt(c.at))}</small>
    ${c.via==="dm"?`<p class="small"><b>💬 運営とDM済みの申請</b>：上のXアカウントが、運営がDMでやり取りしたお店のアカウントと同じか確かめてから承認してください（確認ポストはありません）。</p>`:`<p class="small">${c.via==="post"?"📮 お店のXで確認ポストした申請です。":""}リンク先がお店の公式のアカウント・サイトで、上の確認の言葉が書かれているか確かめてから承認してください。</p>`}
    <div class="row">${s?`<button data-clok="${i}">✅ 承認して引き継ぐ</button>`:""}<button data-clng="${i}">却下する</button></div></li>`}).join("");
  $("cm").innerHTML=adminSummary()+linkAdminHtml()+sbtAdminHtml()+cl+tp+cq+(reports.length?reports.map((r,i)=>`<li><b>${esc(r.spotName||"(看板)")}</b>${esc(RR[r.reason]||r.reason)}${r.note?"：「"+esc(r.note)+"」":""}<br><small>${esc(r.byName||"")} ・ ${esc(fmt(r.at))}${spots.some(s=>s.id===r.spot)||onlineList.some(o=>o.id===r.spot)?"":" ・ 看板はもうありません"}</small>
    ${r.review?`<div class="rvAdm" data-rvq="${esc(r.spot)}|${esc(r.review)}">口コミを読み込み中…</div>`:""}
    <div class="row"><button data-rv="${i}">看板を見る</button>${r.review?`<button data-rvdel="${i}">口コミを削除</button>`:`<button data-rdel="${i}">看板を削除</button>`}<button data-rok="${i}">通報を片付ける</button></div></li>`).join(""):(cq||tp?"":'<li class="note2">通報・お問い合わせはありません。</li>'));
}
$("cm").addEventListener("click",async e=>{
  if(e.target.closest("[data-linkcheck]")){runLinkCheck();return}
  const le=e.target.closest("[data-ledit]"),ne=e.target.closest("[data-nedit]");
  if(le){const s=spots.find(x=>x.id===le.dataset.ledit);if(s){$("chat").classList.remove("open");openForm(s)}return}
  if(ne){const o=onlineList.find(x=>x.id===ne.dataset.nedit);if(o){$("chat").classList.remove("open");openNetForm(o)}return}
  const csvB=e.target.closest("[data-sbtcsv]"),sentB=e.target.closest("[data-sbtsent]"),delB=e.target.closest("[data-sbtdel]");
  if(csvB){sbtDownload(csvB.dataset.sbtcsv);return}
  if(sentB){sbtMarkSent(sentB.dataset.sbtsent);return}
  if(delB){sbtDrop(delB.dataset.sbtdel);return}
  const av=e.target.closest("[data-av]"),an=e.target.closest("[data-an]");
  if(av){const s=spots.find(x=>x.id===av.dataset.av);if(s){$("chat").classList.remove("open");focusSpot(s)}return}
  if(an){const o=onlineList.find(x=>x.id===an.dataset.an);if(o){$("chat").classList.remove("open");if(!document.querySelector(".side").classList.contains("open")&&matchMedia("(max-width:600px)").matches)$("sideT").click();setNetMode(true);$("nq").value=o.name;renderNet()}return}
  const v=e.target.closest("[data-rv]"),d=e.target.closest("[data-rdel]"),k=e.target.closest("[data-rok]"),q=e.target.closest("[data-cqok]");
  const tr=e.target.closest("[data-tpreg]"),tk=e.target.closest("[data-tpok]"),tn=e.target.closest("[data-tpnet]");
  const co=e.target.closest("[data-clok]"),cn=e.target.closest("[data-clng]"),rvd=e.target.closest("[data-rvdel]");
  if(rvd){const r=reports[+rvd.dataset.rvdel];if(!r||!confirm("この口コミを削除しますか？（通報も片付きます）"))return;
    try{await F.deleteDoc(F.doc(DB,"spots",r.spot,"reviews",r.review));await F.deleteDoc(r.ref);rvCache.delete(r.spot);say("口コミを削除しました")}catch(err){console.error(err);say("削除できませんでした")}return}
  if(co||cn){const c=claims[+(co||cn).dataset[co?"clok":"clng"]];if(!c)return;
    if(cn){if(!confirm("この申請を却下しますか？（申請した人には何も届きません）"))return;try{await F.deleteDoc(c.ref);say("却下しました")}catch{say("却下できませんでした")}return}
    if(!confirm(`「${c.spotName}」を ${c.name} さんに引き継ぎますか？\n前の持ち主の受け取りアドレスは外れます。`))return;
    try{const u=await F.getDoc(F.doc(DB,"users",c.by));const ud=u.exists()?u.data():{};
      const batch=F.writeBatch(DB);
      if(c.kind==="online")batch.update(F.doc(DB,"online",c.spot),{by:c.by,xh:ud.xh||"",xid:ud.xid||"",wa:ud.wa||"",ov:true});
      else batch.update(F.doc(DB,"spots",c.spot),{by:c.by,xh:ud.xh||"",xid:ud.xid||"",wa:ud.wa||"",pay:"",ov:true});
      batch.delete(c.ref);await batch.commit();
      say(`引き継ぎました：${c.spotName}`,5000)}
    catch(err){console.error(err);say("引き継げませんでした（"+(err.code||"error")+"）",6000)}return}
  if(tn){const t=tips[+tn.dataset.tpnet];if(!t)return;$("chat").classList.remove("open");
    const urlIn=[t.url,t.place].find(x=>/^https:\/\/[^\s<>"]+$/.test(String(x||"").trim()));
    openNetForm();tipRef=t.ref;
    setTimeout(()=>{$("oN").value=t.name||"";$("oU").value=(urlIn||"").trim();$("oM").value=[t.note,t.place&&t.place!==urlIn&&!/^(ネット|ねっと|online|온라인)$/i.test(t.place.trim())?t.place:""].filter(Boolean).join("\n").slice(0,200);
      say(urlIn?"情報提供の内容を入れました。ジャンルと使えるチェーンを確かめて登録してください":"情報提供の内容を入れました。ショップのURL（https://〜）を入れてください",6000)},300);return}
  if(tk){const t=tips[+tk.dataset.tpok];if(t&&confirm("この情報提供を片付けますか？（登録した後や、載せないと決めたとき）")){try{await F.deleteDoc(t.ref);say("片付けました")}catch{say("できませんでした")}}return}
  if(tr){const t=tips[+tr.dataset.tpreg];if(!t)return;$("chat").classList.remove("open");if(document.body.classList.contains("listOpen"))$("sideT").click();if(netMode)setNetMode(false);$("addB").onclick();tipRef=t.ref;
    setTimeout(()=>{$("iN").value=t.name||"";$("iA").value=t.place||"";$("iM").value=[t.note,t.url].filter(Boolean).join("\n").slice(0,300);say("情報提供の内容を入れました。住所と位置を確かめてから登録してください",6000);
      if(t.place)geocode(t.place).then(g=>{if(g&&g.lat>=20&&g.lat<=46&&g.lng>=122&&g.lng<=154){setTmp([g.lat,g.lng]);map.setView([g.lat,g.lng],17)}}).catch(()=>{})},300);return}
  if(q){const c=contacts[+q.dataset.cqok];if(c){try{await F.deleteDoc(c.ref);say("片付けました")}catch{say("できませんでした")}}}
  if(v){const r=reports[+v.dataset.rv];const mk=r&&markers.get(r.spot);const on=r&&onlineList.find(o=>o.id===r.spot);
    if(!mk&&on){$("chat").classList.remove("open");setNetMode(true);$("nq").value=on.name;renderNet();return}
    if(mk){$("chat").classList.remove("open");clusters.zoomToShowLayer(mk,()=>{map.setView(mk.getLatLng(),17);mk.openPopup()})}else say("看板はもうありません")}
  if(d){const r=reports[+d.dataset.rdel];if(!r)return;if(!d.dataset.sure){d.dataset.sure=1;d.textContent="本当に削除";return}
    try{await F.deleteDoc(F.doc(DB,"spots",r.spot))}catch{}
    try{await F.deleteDoc(F.doc(DB,"online",r.spot))}catch{}
    for(const x of reports.filter(x=>x.spot===r.spot)){try{await F.deleteDoc(x.ref)}catch{}}say("看板と通報を削除しました")}
  if(k){const r=reports[+k.dataset.rok];if(r){try{await F.deleteDoc(r.ref);say("片付けました")}catch{say("できませんでした")}}}
});

// ---- ホーム画面に追加（アプリ化）
let instEvt=null;
if("serviceWorker" in navigator){navigator.serviceWorker.register("sw.js").catch(()=>{})}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();instEvt=e});
// iPhoneは navigator.standalone だけで判断する（Safariで開いているのに「追加済み」と誤判定しないように）
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1),standalone=isIOS?navigator.standalone===true:matchMedia("(display-mode: standalone)").matches;
// 「ホーム画面に追加」ボタンはいつでも出しておく
const inApp=/Line\/|FBAN|FBAV|Instagram|Twitter|X-Client|MicroMessenger/i.test(navigator.userAgent);
function openInstall(){
  const L=(window.I18N&&I18N.lang)||"ja";
  const T={
   ja:{app:`<ol class="steps"><li>このページは、アプリの中のブラウザで開かれています。</li><li>右上や右下の「…」などのメニューから<b>「Safariで開く」</b>（Androidは<b>「ブラウザで開く」</b>）を選んでください。</li><li>開いたら、もう一度このボタンを押してください。</li></ol>`,
       ios:`<ol class="steps"><li>画面の下（または上）にある<b>共有ボタン</b> <span class="ico">□↑</span> を押します。見つからないときは「…」を押すと出てきます。</li><li>メニューを下にずらして<b>「ホーム画面に追加」</b>を押します。</li><li>右上の<b>「追加」</b>を押せば完了です。ホーム画面に「ここ！」のアイコンができます。</li></ol>`,
       btn:`<p>下のボタンを押すと、ホーム画面（アプリ一覧）に追加できます。</p><button type="button" class="btn hot" id="inGo">ホーム画面に追加する</button>`,
       other:`<ol class="steps"><li>ブラウザの右上のメニュー <span class="ico">⋮</span> を押します。</li><li><b>「ホーム画面に追加」</b>または<b>「アプリをインストール」</b>を押します。</li><li>「追加」「インストール」を押せば完了です。</li></ol>`},
   en:{app:`<ol class="steps"><li>This page is open in an app's built-in browser.</li><li>From the “…” menu, choose <b>“Open in Safari”</b> (on Android, <b>“Open in browser”</b>).</li><li>Then tap this button again.</li></ol>`,
       ios:`<ol class="steps"><li>Tap the <b>Share button</b> <span class="ico">□↑</span> at the bottom (or top) of the screen. If you can't find it, tap “…”.</li><li>Scroll down and tap <b>“Add to Home Screen”</b>.</li><li>Tap <b>“Add”</b> at the top right. A “HERE!” icon appears on your home screen.</li></ol>`,
       btn:`<p>Tap the button below to add it to your home screen.</p><button type="button" class="btn hot" id="inGo">Add to Home Screen</button>`,
       other:`<ol class="steps"><li>Tap the browser menu <span class="ico">⋮</span> at the top right.</li><li>Tap <b>“Add to Home screen”</b> or <b>“Install app”</b>.</li><li>Tap “Add” or “Install” to finish.</li></ol>`},
   ko:{app:`<ol class="steps"><li>이 페이지는 앱 안의 브라우저에서 열려 있습니다.</li><li>오른쪽 위나 아래의 “…” 메뉴에서 <b>“Safari로 열기”</b>(Android는 <b>“브라우저로 열기”</b>)를 고르세요.</li><li>열린 뒤 이 버튼을 다시 눌러 주세요.</li></ol>`,
       ios:`<ol class="steps"><li>화면 아래(또는 위)의 <b>공유 버튼</b> <span class="ico">□↑</span>을 누릅니다. 보이지 않으면 “…”을 누르세요.</li><li>메뉴를 아래로 내려 <b>“홈 화면에 추가”</b>를 누릅니다.</li><li>오른쪽 위의 <b>“추가”</b>를 누르면 끝입니다. 홈 화면에 “여기!” 아이콘이 생깁니다.</li></ol>`,
       btn:`<p>아래 버튼을 누르면 홈 화면에 추가할 수 있습니다.</p><button type="button" class="btn hot" id="inGo">홈 화면에 추가하기</button>`,
       other:`<ol class="steps"><li>브라우저 오른쪽 위의 메뉴 <span class="ico">⋮</span>를 누릅니다.</li><li><b>“홈 화면에 추가”</b> 또는 <b>“앱 설치”</b>를 누릅니다.</li><li>“추가” 또는 “설치”를 누르면 끝입니다.</li></ol>`}}[L]||{};
  const h=inApp?T.app:isIOS?T.ios:instEvt?T.btn:T.other;
  $("inBody").innerHTML=h;$("inS").classList.add("open");
  const g=$("inGo");if(g)g.onclick=async()=>{instEvt.prompt();const r=await instEvt.userChoice;instEvt=null;if(r.outcome==="accepted"){$("inS").classList.remove("open");say("ホーム画面に追加しました")}};
}
$("instB").onclick=openInstall;$("inX").onclick=()=>$("inS").classList.remove("open");$("inS").addEventListener("click",e=>{if(e.target.id==="inS")$("inS").classList.remove("open")});
document.addEventListener("click",e=>{if(e.target.closest("[data-install]")){e.preventDefault();openInstall()}});
// スマホで、まだホーム画面に置いていない人に一度だけ、小さく案内する
if(!standalone&&matchMedia("(pointer:coarse)").matches){try{const k="jpyc-inst-hint",n=+(localStorage.getItem(k)||0);if(n<1){localStorage.setItem(k,n+1);setTimeout(()=>{if(document.querySelector(".sheet.open"))return;const b=$("instHint");if(b)b.hidden=false},20000)}}catch{}}
$("instHintGo").onclick=()=>{$("instHint").hidden=true;openInstall()};$("instHintX").onclick=()=>{$("instHint").hidden=true};

// ---- JPYCで払う（QR）
let qrLib=null;
function loadQR(){return qrLib||(qrLib=new Promise((res,rej)=>{const sc=document.createElement("script");sc.src="https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js";sc.onload=()=>res(window.qrcode);sc.onerror=rej;document.head.appendChild(sc)}))}
async function openPay(s){
  const a=payAddr(s);if(!a)return;map.closePopup();
  $("pyN").textContent=`「${s.name}」へのお支払い先`;$("pyA").textContent=a;
  const nets=(s.payNet||[]).filter(n=>NETS.includes(n));
  $("pyNet").textContent="受け取れるチェーン："+(nets.length?nets.join("・"):"お店の人に確認してください");
  $("pyW").href="ethereum:"+a;
  $("pyQ").textContent="QRを作成中…";$("pyS").classList.add("open");
  try{const q=await loadQR();const qr=q(0,"M");qr.addData(a);qr.make();$("pyQ").innerHTML=qr.createSvgTag({cellSize:6,margin:2,scalable:true})}
  catch{$("pyQ").textContent="QRを表示できませんでした。下のアドレスを使ってください。"}
}
$("pyX").onclick=()=>$("pyS").classList.remove("open");
$("pyS").addEventListener("click",e=>{if(e.target.id==="pyS")$("pyS").classList.remove("open")});
$("pyC").onclick=()=>{const a=$("pyA").textContent;navigator.clipboard.writeText(a).then(()=>say("アドレスをコピーしました")).catch(()=>say(a,8000))};

// ---- 移動販売（キッチンカー）
function mobAddrUI(){const m=$("iMob").checked;$("iA").required=!m;$("iAL").textContent=m?"住所（移動販売は空欄・エリアでもOK）":"住所 *";$("adrH").hidden=m}
$("iMob").addEventListener("change",()=>{$("mobF").classList.toggle("open",$("iMob").checked);mobAddrUI()});
async function goLive(id,hours){
  const s=spots.find(x=>x.id===id);if(!s||s.by!==me)return;
  if(!navigator.geolocation){say("この端末では現在地を使えません");return}
  say("現在地を確認中…",8000);
  navigator.geolocation.getCurrentPosition(async p=>{
    const ll={lat:+p.coords.latitude.toFixed(6),lng:+p.coords.longitude.toFixed(6)};
    const r=await reverse(ll);
    const upd={lat:ll.lat,lng:ll.lng,liveUntil:Date.now()+hours*3600000};
    if(r&&r.text){upd.addr=[...r.text].slice(0,120).join("");if(r.pref)upd.pref=r.pref}
    try{await F.updateDoc(F.doc(DB,"spots",id),upd);map.closePopup();map.flyTo([ll.lat,ll.lng],16,{duration:.8});say(`${hm(upd.liveUntil)}まで「営業中」にしました`,4000)}
    catch(e){console.error(e);say("更新できませんでした")}
  },err=>say(err.code===1?"現在地の利用が許可されていません（ブラウザの設定で許可してください）":"現在地を取得できませんでした",5000),{enableHighAccuracy:true,timeout:15000,maximumAge:30000});
}
async function endLive(id){
  try{await F.updateDoc(F.doc(DB,"spots",id),{liveUntil:0});map.closePopup();say("営業終了にしました")}catch{say("更新できませんでした")}
}
// 営業中の表示を1分ごとに更新
setInterval(()=>{if(spots.some(s=>s.mobile))render()},60000);

// ---- スマホ：一覧の開け閉め
$("sideT").onclick=()=>{const o=!document.querySelector(".side").classList.contains("open");document.querySelector(".side").classList.toggle("open",o);document.body.classList.toggle("listOpen",o);$("sideT").textContent=o?"地図を広く":"一覧を開く";$("sideT").setAttribute("aria-expanded",o);setTimeout(()=>map.invalidateSize(),50)};
$("list").addEventListener("click",()=>{if(matchMedia("(max-width:600px)").matches&&document.querySelector(".side").classList.contains("open")){$("sideT").click()}},true);

// ---- 新しい書き込みのお知らせ（広場・自分のお店の掲示板・1対1は既存）
const SEEN="jpyc-seen";
const getSeen=()=>{try{return JSON.parse(localStorage.getItem(SEEN)||"{}")}catch{return{}}};
const setSeen=(k,t)=>{const s=getSeen();s[k]=t;try{localStorage.setItem(SEEN,JSON.stringify(s))}catch{}};
let lounge=[],boards={},unsubL=null,unsubB=new Map(),firstL=true,firstB=new Set();
function markSeen(){
  if(!$("chat").classList.contains("open")||document.hidden)return;
  const now=Date.now();
  if(view.type==="lounge"){setSeen("lounge",now)}
  else if(view.type==="spot"){setSeen("spot:"+view.id,now)}
  badge();
}
function loungeNew(){const t=getSeen().lounge||0;return lounge.filter(m=>m.by!==me&&ms(m.at)>t).length}
function boardNew(){const s=getSeen();let n=0;for(const [id,l] of Object.entries(boards)){const t=s["spot:"+id]||0;n+=l.filter(m=>m.by!==me&&ms(m.at)>t).length}return n}
function startWatch(){
  if(!F||!DB)return;
  if(!unsubL){
    if(!getSeen().lounge)setSeen("lounge",Date.now());// はじめての人は過去分を「既読」に
    unsubL=F.onSnapshot(F.query(F.collection(DB,"chat"),F.orderBy("at","desc"),F.limit(20)),snap=>{
      const prev=new Set(lounge.map(m=>m.id));
      lounge=snap.docs.map(d=>({id:d.id,...d.data({serverTimestamps:"estimate"})}));
      if(!firstL)for(const m of lounge)if(!prev.has(m.id)&&m.by!==me)notify("みんなの広場",m,{type:"lounge"});
      firstL=false;badge();
    },e=>console.error(e));
  }
  // 自分が立てた看板（店主）の掲示板
  const mine=new Set(me?spots.filter(s=>s.by===me).slice(0,10).map(s=>s.id):[]);
  for(const [id,u] of unsubB)if(!mine.has(id)){u();unsubB.delete(id);delete boards[id]}
  for(const id of mine){
    if(unsubB.has(id))continue;
    if(!getSeen()["spot:"+id])setSeen("spot:"+id,Date.now());
    unsubB.set(id,F.onSnapshot(F.query(F.collection(DB,"spots",id,"comments"),F.orderBy("at","desc"),F.limit(30)),snap=>{
      const prev=new Set((boards[id]||[]).map(m=>m.id));
      boards[id]=snap.docs.map(d=>({id:d.id,...d.data({serverTimestamps:"estimate"})}));
      const s=spots.find(x=>x.id===id);
      if(firstB.has(id))for(const m of boards[id])if(!prev.has(m.id)&&m.by!==me)notify((s?s.name:"お店")+" の掲示板",m,{type:"spot",id,title:(s?s.name:"お店")+" の掲示板"});
      firstB.add(id);badge();
    },e=>console.error(e)));
  }
}
// DMの新着もお知らせ
let roomSeenAt={};
function watchDMToast(){
  for(const r of rooms){const t=ms(r.lastAt);if(roomSeenAt[r.id]&&t>roomSeenAt[r.id]&&r.lastBy!==me){notify("メッセージ："+roomName(r),{name:roomName(r),text:r.lastText||""},{type:"dm",rid:r.id,other:r.members.find(u=>u!==me),title:roomName(r)})}roomSeenAt[r.id]=t}
}
let toastT=null,toastView=null;
function notify(where,m,v){
  const open=$("chat").classList.contains("open");
  const same=open&&((v.type==="lounge"&&view.type==="lounge")||(v.type==="spot"&&view.type==="spot"&&view.id===v.id)||(v.type==="dm"&&view.type==="dm"&&view.rid===v.rid));
  if(same&&!document.hidden)return;
  const body=`${m.name||"名無し"}：${m.text||""}`.slice(0,80);
  if(document.hidden&&notifyOn()){try{const n=new Notification(where,{body,icon:"icons/icon-192.png",tag:"jpyc-"+(v.id||v.rid||v.type)});n.onclick=()=>{window.focus();openChat(v);n.close()}}catch{}}
  $("toT").textContent=where;$("toB").textContent=body;toastView=v;
  $("toast").classList.add("show");clearTimeout(toastT);toastT=setTimeout(()=>$("toast").classList.remove("show"),7000);
}
$("toast").addEventListener("click",e=>{if(e.target.id==="toX"){$("toast").classList.remove("show");return}$("toast").classList.remove("show");if(toastView)openChat(toastView)});
document.addEventListener("visibilitychange",()=>{if(!document.hidden)markSeen()});
// ブラウザ通知（このページを開いている間、別のタブやアプリを見ていても届く）
const notifyOn=()=>"Notification" in window&&Notification.permission==="granted"&&(()=>{try{return localStorage.getItem("jpyc-notify")!=="off"}catch{return true}})();
function ntfUI(){
  const b=$("ntfB");
  if(!("Notification" in window)){$("ntf").style.display="none";$("ntfI").hidden=true;return}
  if(Notification.permission==="denied"){$("ntfS").textContent="お知らせは、このブラウザでブロックされています。使うときは、ブラウザの設定でこのサイトの通知を許可してください。";b.hidden=true;return}
  b.classList.toggle("on",notifyOn());b.textContent=notifyOn()?"通知：オン":"通知をオンにする";
  $("ntfI").classList.toggle("on",notifyOn());
}
$("iSt").addEventListener("change",()=>{$("iSUw").hidden=$("iSt").value!=="休業"});
$("iTr").addEventListener("change",()=>{$("trF").hidden=!$("iTr").checked});
// お知らせの設定は🔔を押したときだけ出す（いつも出ていると気になるため）
$("ntfI").onclick=()=>{const o=$("ntf").hidden;$("ntf").hidden=!o;$("ntfI").setAttribute("aria-expanded",o)};
$("ntfB").onclick=async()=>{
  if(notifyOn()){try{localStorage.setItem("jpyc-notify","off")}catch{}ntfUI();return}
  try{localStorage.setItem("jpyc-notify","on")}catch{}
  if(Notification.permission!=="granted"){try{await Notification.requestPermission()}catch{}}
  ntfUI();if(notifyOn())say("このページを開いている間、新しい書き込みを通知します");
};
ntfUI();

// ---- お気に入り（この端末に保存）
let favs=new Set((()=>{try{return JSON.parse(localStorage.getItem("jpyc-fav")||"[]")}catch{return[]}})());
function toggleFav(id){if(favs.has(id))favs.delete(id);else favs.add(id);try{localStorage.setItem("jpyc-fav",JSON.stringify([...favs]))}catch{}say(favs.has(id)?"お気に入りに追加しました（絞り込みの「★お気に入り」で一覧できます）":"お気に入りから外しました");render()}
// ---- 営業時間
const WD=["日","月","火","水","木","金","土"];
const toMin=t=>{const m=/^(\d\d):(\d\d)$/.exec(t||"");return m?+m[1]*60+ +m[2]:null};
function openState(s){
  if(stOn(s))return{k:"",label:""};
  if(s.mobile)return{};
  const o=toMin(s.open),c=toMin(s.close),now=new Date(),d=now.getDay(),m=now.getHours()*60+now.getMinutes(),closed=s.closed||[];
  if(o===null||c===null){return closed.includes(d)?{k:"hol",label:"本日定休日"}:{}}
  const over=c<=o;// 深夜営業（閉店が翌日）
  const prev=(d+6)%7;
  if(over&&m<c&&!closed.includes(prev))return{k:"op",label:"営業中・"+s.close+"まで"};
  if(closed.includes(d))return{k:"hol",label:"本日定休日"};
  if(!over&&m>=o&&m<c)return{k:"op",label:"営業中・"+s.close+"まで"};
  if(over&&m>=o)return{k:"op",label:"営業中・翌"+s.close+"まで"};
  if(m<o)return{k:"cl",label:"準備中・"+s.open+"から"};
  return{k:"cl",label:"本日の営業は終了"};
}
const hoursText=s=>(s.open&&s.close?` ${s.open}〜${s.close}`:"")+((s.closed||[]).length?` ／ 定休日：${(s.closed||[]).slice().sort().map(i=>WD[i]).join("・")}`:"");
// ---- 確認日・新着・キャンペーン
const ago=t=>{const d=Math.floor((Date.now()-t)/86400000);return d<=0?"今日":d===1?"昨日":d+"日前"};
const md=t=>{const d=new Date(t);return (d.getMonth()+1)+"/"+d.getDate()};
// ツカエタを取り消して0件になったら「最後にツカエタ」は出さない
const okTime=s=>s.okAt&&(s.ok||[]).length?ms(s.okAt):0;
function lastChk(s){const a=[[okTime(s),"ツカエタ"],[+s.ck||0,"情報の更新"],[s.at?ms(s.at):0,"登録"]].filter(x=>x[0]>0).sort((x,y)=>y[0]-x[0]);return a[0]||[0,""]}
// 一覧の新しさ。使えた日は okAt、情報を直した日は ck、載せた日は at。
// 詳細の「最終確認」と同じく、この3つのうちいちばん新しい日を見る。日付が無い、または60日より古い店だけ「まだ使えますか？」
const STALE_MS=60*86400000;
const confirmAt=s=>Math.max(okTime(s),+s.ck||0,s.at?ms(s.at):0);
function isStale(s){const t=confirmAt(s);return !t||Date.now()-t>STALE_MS}
function freshChip(s){
  const used=okTime(s),ck=+s.ck||0,at=s.at?ms(s.at):0;
  if(used&&used>=ck)return {tx:`✅ 最終利用 ${ago(used)}`,cls:"used"};
  if(ck)return {tx:`🗓 確認 ${md(ck)}`,cls:"chk"};
  if((s.ok||[]).length)return {tx:`✅ 使えた ${(s.ok||[]).length}`,cls:"used"};
  if(at)return {tx:`🗓 登録 ${md(at)}`,cls:"reg"};
  return {tx:"",cls:""};
}
function freshLv(s){const t=lastChk(s)[0];if(!t)return "none";const d=(Date.now()-t)/86400000;return d<=30?"new":d<=90?"mid":"old"}
function freshTag(s){const t=okTime(s);return t?`✅ ${ago(t)}に使えた`:"使えた報告なし"}
function checkText(s){const[t,k]=lastChk(s);return t?`🗓 最終確認：${esc(md(t))}（${esc(ago(t))}・${k}）`:"🗓 まだ確認の記録はありません"}
// ツカエタの件数と、最後に押された日だけ。誰が押したかは出さない
function usedHtml(s){const n=(s.ok||[]).length,t=okTime(s);if(!n)return `<p class="used empty">まだ報告なし。使ったら教えてね</p>`;
  return `<p class="used"><span>使えた報告 ${n}件</span>${t?`<span>最近使われた日: ${esc(md(t))}</span>`:""}</p>`}
const isNew=s=>s.at&&Date.now()-s.at<14*86400000;
// お店のお知らせ：臨時休業（期限が来たら自動で解除）・移転
// 実証実験（期間限定）：終わる日を過ぎたら、登録した人と運営以外には出さない
const trOn=s=>!!(s&&+s.trialUntil>0);
const trEnd=s=>trOn(s)&&+s.trialUntil<Date.now();
const trText=s=>trEnd(s)?"🧪 実証実験は終了しました":"🧪 実証実験・"+md(+s.trialUntil)+"まで";
function visSpots(){return rawSpots.filter(s=>!trEnd(s)||admin||(me&&s.by===me)).map(s=>FEED_SCHED[s.id]?{...s,sched:FEED_SCHED[s.id],feed:1}:s)}
// ---- お店のアプリと連携：出店予定をお店が公開しているデータから自動で読み込む（お店の了承済み）
// 形式：[{date:"2026-12-20",name:"場所",time:"11:00-15:00"（空欄可）,lat,lng}]。「一般販売なし」の日は出さない
const SCHED_FEEDS={"6wFCqRIEaNGv3VVT54j9":"https://kimura-jane.github.io/kanatae-app/spots-feed.json"};
const FEED_SCHED={};
// お店のアプリ（時間などは、お店のアプリで最新を見てもらう）
const SCHED_APPS={"6wFCqRIEaNGv3VVT54j9":{ios:"https://apps.apple.com/jp/app/id6760612778"}};
async function loadFeeds(){let changed=false;
  for(const[id,url]of Object.entries(SCHED_FEEDS)){
    try{const r=await fetch(url,{cache:"no-cache"});if(!r.ok)continue;const a=await r.json();if(!Array.isArray(a))continue;
      const t=ymd(Date.now()),max=schedMax();
      const L=a.filter(x=>x&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&x.date>=t&&x.date<=max&&isFinite(x.lat)&&isFinite(x.lng)&&!/一般販売なし/.test(x.name||""))
        .map(x=>{const m=String(x.time||"").match(/^(\d{1,2}):(\d{2})\s*[-〜~]\s*(\d{1,2}):(\d{2})$/);const p=String(x.name||"出店").slice(0,60);
          const o={d:x.date,p,lat:+x.lat,lng:+x.lng};if(m){o.s=m[1].padStart(2,"0")+":"+m[2];o.e=m[3].padStart(2,"0")+":"+m[4]}else{o.s="";o.e="";o.nt=1}return o})
        .sort((a,b)=>(a.d+a.s).localeCompare(b.d+b.s)).slice(0,30);
      FEED_SCHED[id]=L;changed=true}catch{}}
  if(changed&&rawSpots.length){spots=visSpots();render()}}
setTimeout(loadFeeds,1500);setInterval(loadFeeds,3*3600e3);
const stOn=s=>!!(s&&(s.st==="移転"||(s.st==="休業"&&(!s.stUntil||s.stUntil>Date.now()))));
const stText=s=>s.st==="移転"?"移転しました":"臨時休業中"+(s.stUntil?"（"+md(s.stUntil)+"まで）":"");
const promoOn=s=>!!(s&&s.promo&&typeof s.promoUntil==="number"&&s.promoUntil>Date.now());
function listTags(s){const a=[];if(trOn(s))a.push('<span class="t2 tri">'+esc(trEnd(s)?"🧪 終了":"🧪 〜"+md(+s.trialUntil))+'</span>');if(favs.has(s.id))a.push('<span class="t2 fav">★</span>');if(isNew(s))a.push('<span class="t2 new">NEW</span>');if(promoOn(s))a.push('<span class="t2 pro" translate="no">'+esc(s.promo.slice(0,40))+'</span>');(s.wallets||[]).filter(w=>WALLETS.includes(w)&&w!=="その他のウォレット").forEach(w=>a.push('<span class="t2 walt" translate="no">'+esc(w.replace(" Wallet",""))+'</span>'));
  {const c=freshChip(s),bits=[];if(c.tx)bits.push('<span class="t2 '+c.cls+'">'+esc(c.tx)+'</span>');if(isStale(s))bits.push('<span class="ask" data-ask="'+esc(s.id)+'">まだ使えますか？</span>');if(bits.length)a.unshift('<span class="frRow">'+bits.join("")+'</span>')}
  const os=openState(s);if(os.k)a.push(`<span class="st ${os.k}">${esc(os.label)}</span>`);return a.length?`<span class="tags2">${a.join("")}</span>`:""}
// ---- 写真（X・Instagram の投稿を表示。写真はこちらに保存しません）
const PHOTO_RE=/^https:\/\/((www\.)?(x|twitter)\.com\/[A-Za-z0-9_]{1,15}\/status\/\d+|(www\.)?instagram\.com\/(p|reel)\/[A-Za-z0-9_-]+)\/?(\?[^\s"<>]*)?$/;
const loaded={};
function loadScript(src){return loaded[src]||(loaded[src]=new Promise((res,rej)=>{const sc=document.createElement("script");sc.src=src;sc.async=true;sc.onload=res;sc.onerror=rej;document.head.appendChild(sc)}))}
async function openPhoto(s){
  map.closePopup();$("phN").textContent=s.name;$("phO").href=s.photo;$("phS").classList.add("open");
  const b=$("phB");b.textContent="読み込み中…";
  try{
    if(/instagram\.com/.test(s.photo)){
      b.innerHTML=`<blockquote class="instagram-media" data-instgrm-permalink="${esc(s.photo.split("?")[0])}" data-instgrm-version="14"></blockquote>`;
      await loadScript("https://www.instagram.com/embed.js");window.instgrm&&window.instgrm.Embeds.process();
    }else{
      const u=s.photo.replace("://x.com","://twitter.com").split("?")[0];
      b.innerHTML=`<blockquote class="twitter-tweet" data-lang="${window.I18N&&I18N.lang!=="ja"?I18N.lang:"ja"}" data-dnt="true"><a href="${esc(u)}"></a></blockquote>`;
      await loadScript("https://platform.twitter.com/widgets.js");window.twttr&&window.twttr.widgets&&window.twttr.widgets.load(b);
    }
  }catch{b.textContent="表示できませんでした。「元の投稿を開く」から見てください。"}
}
$("phX").onclick=()=>{$("phS").classList.remove("open");$("phB").innerHTML=""};
$("phS").addEventListener("click",e=>{if(e.target.id==="phS"){$("phS").classList.remove("open");$("phB").innerHTML=""}});
