// 絞り込みの判定（画面に触らない部分）。app.js と filter.test.js の両方から使う
export const HOWS=["店頭でQR・アドレス提示","Rejiレジ（金額入りQR）","請求書・送金","ECサイト決済","その他"];
export const NETS=["Ethereum","Polygon","Avalanche","Kaia"];
// 地図の「絞る」に並ぶよく使う絞り込み
export const MAP_QUICK=["open","promo","sched","fav","new"];
// 一覧の絞り込み欄（検索語・都道府県・カテゴリ・お店の種類・チェーン・払い方）
export const LIST_FILTER_IDS=["fq","fp","fc","fm","fn","fh"];

// お店1軒が条件に合うか。条件どうしは AND。mode(s,mo) は「お店の種類」の判定（営業中・お気に入りなど）
export function matchShop(s,f={},mode=()=>true){
  const {q="",p="",c="",mo="",ch="",how=""}=f;
  if(ch&&!(s.payNet||[]).includes(ch))return false;
  if(how&&s.how!==how)return false;
  if(p&&String(s.pref)!==String(p))return false;
  if(c&&f.catOf&&f.catOf(s)!==c)return false;
  if(q&&f.blobOf&&!f.blobOf(s).includes(q))return false;
  if(mo&&!mode(s,mo))return false;
  return true;
}
export const filterShops=(spots,f,mode)=>spots.filter(s=>matchShop(s,f,mode));

// 地図の「絞る」ボタンに出す状態（よく使う絞り込み・チェーン・払い方のうち、いくつ選んでいるか）
export function mapFilterState({fm="",fn="",fh=""}={}){
  const quick=MAP_QUICK.includes(fm)?fm:"";
  const parts=[quick,fn,fh].filter(Boolean);
  return {quick,chain:fn||"",how:fh||"",count:parts.length,active:parts.length>0};
}
// 地図の「✕」「絞り込みを解除」で戻す値（地図のメニューで選べる3つだけ）
export function clearedMapFilters(){return {fm:"",fn:"",fh:""}}
