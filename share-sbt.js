// 「ツカエタ」のあととスタンプ帳からXへ出す文面。
// Frog BO 記念SBTは 1軒でブロンズ、3軒でシルバー、5軒でゴールド、10軒でプラチナ、20軒でダイヤモンド、30軒でレインボー。
const LINES = {
  ja: {
    0: "あと1軒でブロンズSBT🐸",
    1: "ブロンズSBT達成🐸 あと2軒でシルバーSBT",
    2: "あと1軒でシルバーSBT🐸",
    3: "シルバーSBT達成🐸！あと2軒でゴールド",
    4: "あと1軒でゴールドSBT🐸",
    5: "ゴールドSBT達成🐸！あと5軒でプラチナ",
    6: "あと4軒でプラチナSBT🐸",
    7: "あと3軒でプラチナSBT🐸",
    8: "あと2軒でプラチナSBT🐸",
    9: "あと1軒でプラチナSBT🐸",
    10: "プラチナSBT達成🐸 あと10軒でダイヤモンド",
    11: "あと9軒でダイヤモンドSBT🐸",
    12: "あと8軒でダイヤモンドSBT🐸",
    13: "あと7軒でダイヤモンドSBT🐸",
    14: "あと6軒でダイヤモンドSBT🐸",
    15: "あと5軒でダイヤモンドSBT🐸",
    16: "あと4軒でダイヤモンドSBT🐸",
    17: "あと3軒でダイヤモンドSBT🐸",
    18: "あと2軒でダイヤモンドSBT🐸",
    19: "あと1軒でダイヤモンドSBT🐸",
    20: "ダイヤモンドSBT達成🐸 あと10軒でレインボー",
    21: "あと9軒でレインボーSBT🐸",
    22: "あと8軒でレインボーSBT🐸",
    23: "あと7軒でレインボーSBT🐸",
    24: "あと6軒でレインボーSBT🐸",
    25: "あと5軒でレインボーSBT🐸",
    26: "あと4軒でレインボーSBT🐸",
    27: "あと3軒でレインボーSBT🐸",
    28: "あと2軒でレインボーSBT🐸",
    29: "あと1軒でレインボーSBT🐸",
    "30+": "レインボーSBT達成🐸（全6種コンプリート！）",
  },
  en: {
    0: "1 shop to Bronze SBT🐸",
    1: "Bronze SBT unlocked🐸 — 2 shops to Silver",
    2: "1 shop to Silver SBT🐸",
    3: "Silver SBT unlocked🐸! 2 shops to Gold",
    4: "1 shop to Gold SBT🐸",
    5: "Gold SBT unlocked🐸! 5 shops to Platinum",
    6: "4 shops to Platinum SBT🐸",
    7: "3 shops to Platinum SBT🐸",
    8: "2 shops to Platinum SBT🐸",
    9: "1 shop to Platinum SBT🐸",
    10: "Platinum SBT unlocked🐸 — 10 shops to Diamond",
    11: "9 shops to Diamond SBT🐸",
    12: "8 shops to Diamond SBT🐸",
    13: "7 shops to Diamond SBT🐸",
    14: "6 shops to Diamond SBT🐸",
    15: "5 shops to Diamond SBT🐸",
    16: "4 shops to Diamond SBT🐸",
    17: "3 shops to Diamond SBT🐸",
    18: "2 shops to Diamond SBT🐸",
    19: "1 shop to Diamond SBT🐸",
    20: "Diamond SBT unlocked🐸 — 10 shops to Rainbow",
    21: "9 shops to Rainbow SBT🐸",
    22: "8 shops to Rainbow SBT🐸",
    23: "7 shops to Rainbow SBT🐸",
    24: "6 shops to Rainbow SBT🐸",
    25: "5 shops to Rainbow SBT🐸",
    26: "4 shops to Rainbow SBT🐸",
    27: "3 shops to Rainbow SBT🐸",
    28: "2 shops to Rainbow SBT🐸",
    29: "1 shop to Rainbow SBT🐸",
    "30+": "Rainbow SBT unlocked🐸 (all 6 complete!)",
  },
  ko: {
    0: "브론즈 SBT까지 1곳🐸",
    1: "브론즈 SBT 달성🐸 실버까지 2곳",
    2: "실버 SBT까지 1곳🐸",
    3: "실버 SBT 달성🐸! 골드까지 2곳",
    4: "골드 SBT까지 1곳🐸",
    5: "골드 SBT 달성🐸! 플래티넘까지 5곳",
    6: "플래티넘 SBT까지 4곳🐸",
    7: "플래티넘 SBT까지 3곳🐸",
    8: "플래티넘 SBT까지 2곳🐸",
    9: "플래티넘 SBT까지 1곳🐸",
    10: "플래티넘 SBT 달성🐸 다이아몬드까지 10곳",
    11: "다이아몬드 SBT까지 9곳🐸",
    12: "다이아몬드 SBT까지 8곳🐸",
    13: "다이아몬드 SBT까지 7곳🐸",
    14: "다이아몬드 SBT까지 6곳🐸",
    15: "다이아몬드 SBT까지 5곳🐸",
    16: "다이아몬드 SBT까지 4곳🐸",
    17: "다이아몬드 SBT까지 3곳🐸",
    18: "다이아몬드 SBT까지 2곳🐸",
    19: "다이아몬드 SBT까지 1곳🐸",
    20: "다이아몬드 SBT 달성🐸 레인보우까지 10곳",
    21: "레인보우 SBT까지 9곳🐸",
    22: "레인보우 SBT까지 8곳🐸",
    23: "레인보우 SBT까지 7곳🐸",
    24: "레인보우 SBT까지 6곳🐸",
    25: "레인보우 SBT까지 5곳🐸",
    26: "레인보우 SBT까지 4곳🐸",
    27: "레인보우 SBT까지 3곳🐸",
    28: "레인보우 SBT까지 2곳🐸",
    29: "레인보우 SBT까지 1곳🐸",
    "30+": "레인보우 SBT 달성🐸 (6종 컴플리트!)",
  },
};

const RANKS = {
  en: { "見習い前": "before apprentice", "見習い": "apprentice", "修行中": "training", "一人前": "skilled", "達人": "expert", "名人": "master", "JPYC和尚": "JPYC monk" },
  ko: { "見習い前": "입문 전", "見習い": "입문", "修行中": "수행 중", "一人前": "어엿한 한 사람", "達人": "달인", "名人": "명인", "JPYC和尚": "JPYC 큰스님" },
};

export function sbtProgressLine(count, lang = "ja") {
  const n = count | 0;
  const L = LINES[lang] || LINES.ja;
  if (n >= 30) return L["30+"];
  if (n <= 0) return L[0];
  return L[n];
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
