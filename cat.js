// お店のカテゴリは、看板の上のピルとくわしくの本文で必ず同じ表示名にする。
const CATS = ["飲食", "カフェ・バー", "小売・ショップ", "サービス", "医療・ヘルスケア", "治療院・ボディケア", "美容・サロン", "宿泊・観光", "神社・お寺", "その他"];
// 長い語を先に見る（「飲食店」が「飲食」より先）
const ALIAS = [
  ["飲食店", "飲食"],
  ["レストラン", "飲食"],
  ["居酒屋", "飲食"],
  ["喫茶", "カフェ・バー"],
  ["カフェ", "カフェ・バー"],
  ["バー", "カフェ・バー"],
  ["小売店", "小売・ショップ"],
  ["物販", "小売・ショップ"],
  ["雑貨", "小売・ショップ"],
  ["小売", "小売・ショップ"],
  ["ショップ", "小売・ショップ"],
  ["美容院", "美容・サロン"],
  ["美容室", "美容・サロン"],
  ["サロン", "美容・サロン"],
  ["接骨", "治療院・ボディケア"],
  ["整体", "治療院・ボディケア"],
  ["クリニック", "医療・ヘルスケア"],
  ["病院", "医療・ヘルスケア"],
  ["ホテル", "宿泊・観光"],
  ["旅館", "宿泊・観光"],
  ["神社", "神社・お寺"],
  ["寺院", "神社・お寺"],
  ["お寺", "神社・お寺"],
];

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function normCat(raw) {
  const s = String(raw ?? "").normalize("NFKC").replace(/\s+/g, "");
  if (CATS.includes(s)) return s;
  const hit = ALIAS.find(([k]) => s.includes(k));
  return hit ? hit[1] : "その他";
}

// 上のピルとくわしくの本文は、この1つの結果だけを使う。
export function categoryViews(raw) {
  const label = normCat(raw);
  const safe = esc(label);
  return {
    label,
    pill: `<span class="catPill">${safe}</span>`,
    body: `<div class="meta catBody"><span class="catWrap"><span class="catK">カテゴリ：</span><span class="catV">${safe}</span></span></div>`,
  };
}
