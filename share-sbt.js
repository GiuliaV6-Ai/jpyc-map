// 「ツカエタ」のあととスタンプ帳からXへ出す文面。
// Frog BO 記念SBTは 1軒でブロンズ、3軒でシルバー、5軒でゴールド。
const LINES = {
  ja: {
    0: "あと1軒でブロンズSBT🐸",
    1: "ブロンズSBT達成🐸 あと2軒でシルバーSBT",
    2: "あと1軒でシルバーSBT🐸",
    3: "シルバーSBT達成🐸！あと2軒でゴールド",
    4: "あと1軒でゴールドSBT🐸",
    5: "ゴールドSBT達成🐸（全3種コンプリート！）",
  },
  en: {
    0: "1 shop to Bronze SBT🐸",
    1: "Bronze SBT unlocked🐸 — 2 shops to Silver",
    2: "1 shop to Silver SBT🐸",
    3: "Silver SBT unlocked🐸! 2 shops to Gold",
    4: "1 shop to Gold SBT🐸",
    5: "Gold SBT unlocked🐸 (all 3 complete!)",
  },
  ko: {
    0: "브론즈 SBT까지 1곳🐸",
    1: "브론즈 SBT 달성🐸 실버까지 2곳",
    2: "실버 SBT까지 1곳🐸",
    3: "실버 SBT 달성🐸! 골드까지 2곳",
    4: "골드 SBT까지 1곳🐸",
    5: "골드 SBT 달성🐸 (3종 컴플리트!)",
  },
};
const RANKS = {
  en: { "見習い前": "before apprentice", "見習い": "apprentice", "修行中": "training", "一人前": "skilled", "達人": "expert", "名人": "master", "JPYC和尚": "JPYC monk" },
  ko: { "見習い前": "입문 전", "見習い": "입문", "修行中": "수행 중", "一人前": "어엿한 한 사람", "達人": "달인", "名人": "명인", "JPYC和尚": "JPYC 큰스님" },
};

export function sbtProgressLine(count, lang = "ja") {
  const n = count | 0;
  const L = LINES[lang] || LINES.ja;
  if (n >= 5) return L[5];
  if (n === 4) return L[4];
  if (n === 3) return L[3];
  if (n === 2) return L[2];
  if (n === 1) return L[1];
  return L[0];
}
function shopName(name) {
  return String(name || "").trim().slice(0, 60);
}
function rankLabel(rank, lang) {
  const raw = String(rank || "");
  const table = RANKS[lang];
  return (table && table[raw]) || raw;
}

export function tsukaetaShareText({ name, count, lang = "ja" } = {}) {
  const shop = shopName(name);
  const prog = sbtProgressLine(count, lang);
  if (lang === "en") return `${shop} — paid with JPYC!\n${prog}\n#JPYCツカエルMAP`;
  if (lang === "ko") return `${shop}에서 JPYC로 결제했어요!\n${prog}\n#JPYCツカエルMAP`;
  return `${shop}でJPYC使えた！\n${prog}\n#JPYCツカエルMAP`;
}
export function stampBookShareText({ count, rank, lang = "ja" } = {}) {
  const n = count | 0;
  const prog = sbtProgressLine(n, lang);
  const rk = rankLabel(rank, lang);
  if (lang === "en") return `BO's stamp book: ${n} JPYC shop${n === 1 ? "" : "s"} (${rk})\n${prog}\n#JPYC #JPYCツカエルMAP`;
  if (lang === "ko") return `BO 스탬프북: JPYC 가게 ${n}곳 (${rk})\n${prog}\n#JPYC #JPYCツカエルMAP`;
  return `BOくんのスタンプ帳：JPYCが使えるお店を${n}軒まわりました（${rk}）\n${prog}\n#JPYC #JPYCツカエルMAP`;
}
export function xPostUrl(text, url) {
  return "https://x.com/intent/post?text=" + encodeURIComponent(text) + "&url=" + encodeURIComponent(url);
}

// X の概算（ASCII は 1、それ以外は 2）。URL は別枠で 23。
export function xWeight(text) {
  let n = 0;
  for (const ch of String(text)) n += ch.codePointAt(0) <= 0x10ff ? 1 : 2;
  return n;
}
