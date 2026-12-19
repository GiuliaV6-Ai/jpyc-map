// Frog BO 記念SBT（Polygon・譲渡不可）の申請で使う、画面と中継サーバー共通のチェック。
// ウォレットは 0x と16進数40桁。同じアドレス＋同じ階級は1回だけ（文書IDで重ならないようにする）。

export const SBT_NEED = Object.freeze({ bronze: 1, silver: 3, gold: 5, platinum: 10, diamond: 20, rainbow: 30 });
export const SBT_ORDER = Object.freeze(["bronze", "silver", "gold", "platinum", "diamond", "rainbow"]);
const ADDR = /^0x[0-9a-fA-F]{40}$/i;

export function sbtNormAddress(v) {
  const s = String(v ?? "").replace(/\s+/g, "");
  return ADDR.test(s) ? "0x" + s.slice(2).toLowerCase() : "";
}

export function sbtPickTiers(raw) {
  const src = Array.isArray(raw) ? raw : raw == null || raw === "" ? [] : [raw];
  const want = new Set();
  for (const t of src) {
    const k = String(t || "").trim().toLowerCase();
    if (Object.prototype.hasOwnProperty.call(SBT_NEED, k)) want.add(k);
  }
  return SBT_ORDER.filter((k) => want.has(k));
}

export function sbtDocId(tier, address) {
  const a = sbtNormAddress(address);
  if (!SBT_NEED[tier] || !a) return "";
  return tier + "_" + a;
}

// Thirdweb の一括エアドロにそのまま渡す CSV（address,quantity）。同じアドレスは1行。
export function sbtCsv(rows) {
  const lines = ["address,quantity"];
  const seen = new Set();
  for (const r of rows || []) {
    const a = sbtNormAddress(r && (r.address || r.addr));
    if (!a || seen.has(a)) continue;
    const tier = r && r.tier != null ? String(r.tier) : "";
    if (tier && !Object.prototype.hasOwnProperty.call(SBT_NEED, tier)) continue;
    seen.add(a);
    const q = Math.floor(Number(r && r.quantity));
    lines.push(a + "," + (q >= 1 && q <= 100 ? q : 1));
  }
  return lines.join("\n") + "\n";
}

export function sbtUnlocked(stamps, tier) {
  const need = SBT_NEED[tier];
  return typeof need === "number" && (stamps | 0) >= need;
}

// 申請メール（平文）。階級の表示名と、ウォレットの短縮（全アドレスは管理画面に残す）。
export const SBT_TIER_JA = Object.freeze({ bronze: "ブロンズ", silver: "シルバー", gold: "ゴールド", platinum: "プラチナ", diamond: "ダイヤモンド", rainbow: "レインボー" });
export const SBT_MAIL_FROM = "JPYCツカエルMAP <onboarding@resend.dev>";

export function sbtTierLabel(tier) {
  return SBT_TIER_JA[String(tier || "").trim().toLowerCase()] || "";
}

export function sbtShortAddress(address) {
  const a = sbtNormAddress(address);
  if (!a) return "";
  return a.slice(0, 6) + "…" + a.slice(-4);
}

export function sbtMailFrom(from) {
  const v = typeof from === "string" ? from.trim() : "";
  return v || SBT_MAIL_FROM;
}

// 日本時間の「YYYY-MM-DD HH:MM:SS」。引数はミリ秒か、Date が読める文字列。
export function sbtJstStamp(at = Date.now()) {
  const ms = typeof at === "number" ? at : Date.parse(at);
  if (!Number.isFinite(ms)) return "";
  const d = new Date(ms + 9 * 3600e3);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}`;
}

const mailLine = (v, n) => [...String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim()].slice(0, n).join("");

export function sbtClaimMail({ tiers, stamps, nick, xh, address, at } = {}) {
  const labels = sbtPickTiers(tiers).map((t) => SBT_TIER_JA[t]);
  const names = labels.join("・");
  const subject = names
    ? `【JPYCツカエルMAP】記念SBTの申請が届きました（${names}）`
    : "【JPYCツカエルMAP】記念SBTの申請が届きました";
  const lines = [
    "JPYCツカエルMAP に、記念SBTの申請が届きました。",
    "",
    `申請された階級：${labels.join("、")}`,
    `ツカエタ数：${stamps | 0}`,
  ];
  const name = mailLine(nick, 40);
  const handle = mailLine(String(xh ?? "").replace(/^@+/, ""), 15);
  if (name) lines.push(`ニックネーム：${name}`);
  if (handle) lines.push(`X：@${handle}`);
  const short = sbtShortAddress(address);
  if (short) lines.push(`ウォレット：${short}`);
  lines.push("ウォレットの全アドレスは、管理画面にあります。");
  lines.push("");
  lines.push(`申請日時：${sbtJstStamp(at)}（日本時間）`);
  lines.push("");
  lines.push("https://jpyc-map.pages.dev/");
  lines.push("「管理」タブを開き、Thirdweb用のCSVをダウンロードしてください。");
  return { subject, text: lines.join("\n") };
}

export function sbtTestMail() {
  return {
    subject: "【JPYCツカエルMAP】記念SBTのメール通知テスト",
    text: "JPYCツカエルMAP の記念SBTのメール通知がつながりました。\n新しい申請が届くと、この宛先にお知らせします。",
  };
}
