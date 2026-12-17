// Frog BO 記念SBT（Polygon・譲渡不可）の申請で使う、画面と中継サーバー共通のチェック。
// ウォレットは 0x と16進数40桁。同じアドレス＋同じ階級は1回だけ（文書IDで重ならないようにする）。

export const SBT_NEED = Object.freeze({ bronze: 1, silver: 3, gold: 5 });
export const SBT_ORDER = Object.freeze(["bronze", "silver", "gold"]);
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
