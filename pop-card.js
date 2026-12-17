// 店頭に置くA5の「JPYC使えます」POP。QRは qr.js だけで作り、画像APIは使わない。
import { makeQr } from "./qr.js";

export const POP_W = 1480;
export const POP_H = 2100;
const CHAINS = ["Polygon", "Ethereum", "Avalanche", "Kaia"];
const ID_RE = /^[A-Za-z0-9_-]{1,64}$/;

export const POP_TEXT = {
  ja: {
    brand: "JPYCツカエルMAP",
    headline: "JPYC使えます",
    footer: "JPYCツカエルMAP 掲載店",
    scan: "スマホで読み取るとお店ページ・地図が開きます",
  },
  en: {
    brand: "JPYC Map",
    headline: "JPYC accepted",
    footer: "Listed on JPYC Map",
    scan: "Scan with your phone to open this shop and the map",
  },
  ko: {
    brand: "JPYC 맵",
    headline: "JPYC 사용 가능",
    footer: "JPYC 맵 게재 가게",
    scan: "스마트폰으로 읽으면 가게 페이지와 지도가 열립니다",
  },
};

export function popPageUrl(id) {
  const s = String(id || "");
  if (!ID_RE.test(s)) return "";
  return "https://jpyc-map.pages.dev/s/" + s;
}
export function popChains(list) {
  const set = new Set(list || []);
  return CHAINS.filter(c => set.has(c));
}
export function popCopy(lang) {
  return POP_TEXT[lang] || POP_TEXT.ja;
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
function fitFont(ctx, text, weight, start, min, maxW) {
  let size = start;
  ctx.font = `${weight} ${size}px "Noto Sans JP", sans-serif`;
  while (size > min && ctx.measureText(text).width > maxW) {
    size -= 2;
    ctx.font = `${weight} ${size}px "Noto Sans JP", sans-serif`;
  }
  return size;
}
function nameLines(ctx, name, maxW) {
  const size = fitFont(ctx, name, 900, 72, 40, maxW);
  ctx.font = `900 ${size}px "Noto Sans JP", sans-serif`;
  if (!name || ctx.measureText(name).width <= maxW) return { size, lines: name ? [name] : [] };
  const mid = Math.ceil(name.length / 2);
  return { size, lines: [name.slice(0, mid), name.slice(mid)] };
}
function drawChains(ctx, chains, y, width) {
  const size = fitFont(ctx, chains.join("  "), 700, 32, 22, width - 120);
  ctx.font = `700 ${size}px "Noto Sans JP", sans-serif`;
  const gap = 16;
  const pads = chains.map(c => ctx.measureText(c).width + size + 28);
  const total = pads.reduce((a, b) => a + b, 0) + gap * (chains.length - 1);
  let x = (width - total) / 2;
  const h = size + 26;
  chains.forEach((c, i) => {
    const w = pads[i];
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 4;
    roundRect(ctx, x, y, w, h, h / 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#111111";
    ctx.fillText(c, x + w / 2, y + h / 2);
    x += w + gap;
  });
  return y + h;
}
function drawQr(ctx, qr, x, y, cell) {
  const quiet = 4;
  const n = qr.size + quiet * 2;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x, y, n * cell, n * cell);
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 6;
  ctx.strokeRect(x + 3, y + 3, n * cell - 6, n * cell - 6);
  ctx.fillStyle = "#000000";
  for (let row = 0; row < qr.size; row++) {
    for (let col = 0; col < qr.size; col++) {
      if (!qr.modules[row * qr.size + col]) continue;
      ctx.fillRect(x + (col + quiet) * cell, y + (row + quiet) * cell, cell, cell);
    }
  }
  return n * cell;
}

export function drawPop(ctx, shop, lang) {
  const W = POP_W, H = POP_H;
  const T = popCopy(lang);
  const url = shop.url || popPageUrl(shop.id);
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#ffd60a";
  ctx.fillRect(0, 0, W, 250);
  ctx.fillStyle = "#111111";
  ctx.fillRect(0, 250, W, 14);
  fitFont(ctx, T.brand, 900, 68, 40, W - 120);
  ctx.fillText(T.brand, W / 2, 125);

  const head = fitFont(ctx, T.headline, 900, 148, 84, W - 160);
  const hw = ctx.measureText(T.headline).width;
  const hy = 460;
  ctx.fillStyle = "#ffd60a";
  roundRect(ctx, (W - hw) / 2 - 36, hy - head * 0.68, hw + 72, head * 1.2, 18);
  ctx.fill();
  ctx.fillStyle = "#111111";
  ctx.fillText(T.headline, W / 2, hy);

  const named = nameLines(ctx, String(shop.name || ""), W - 220);
  const lineH = named.size + 12;
  const boxH = named.lines.length * lineH + 36;
  const boxY = 620;
  const widest = Math.max(...named.lines.map(line => ctx.measureText(line).width), 280);
  const boxW = Math.min(W - 160, Math.max(widest + 96, 520));
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#111111";
  roundRect(ctx, (W - boxW) / 2, boxY, boxW, boxH, 22);
  ctx.stroke();
  ctx.fillStyle = "#111111";
  ctx.font = `900 ${named.size}px "Noto Sans JP", sans-serif`;
  named.lines.forEach((line, i) => {
    ctx.fillText(line, W / 2, boxY + 18 + lineH / 2 + i * lineH);
  });

  let y = boxY + boxH + 48;
  const meta = [shop.cat, shop.area].filter(Boolean).join("  ·  ");
  if (meta) {
    fitFont(ctx, meta, 700, 36, 24, W - 140);
    ctx.fillStyle = "#222222";
    ctx.fillText(meta, W / 2, y + 8);
    y += 64;
  }
  const chains = popChains(shop.chains);
  if (chains.length) {
    y = drawChains(ctx, chains, y, W) + 28;
  }

  const qr = makeQr(url, { ecc: "Q" });
  const footTop = 1860;
  const avail = Math.max(280, footTop - y);
  const cell = Math.max(8, Math.floor(Math.min(780, avail) / (qr.size + 8)));
  const qpix = (qr.size + 8) * cell;
  const qx = Math.round((W - qpix) / 2);
  const qy = Math.round(y + Math.max(0, (avail - qpix) / 2));
  drawQr(ctx, qr, qx, qy, cell);

  ctx.fillStyle = "#fff8d0";
  ctx.fillRect(0, 1860, W, H - 1860);
  ctx.fillStyle = "#111111";
  ctx.fillRect(0, 1860, W, 8);
  fitFont(ctx, T.footer, 900, 40, 26, W - 120);
  ctx.fillStyle = "#111111";
  ctx.fillText(T.footer, W / 2, 1935);
  fitFont(ctx, T.scan, 700, 30, 20, W - 120);
  ctx.fillStyle = "#222222";
  ctx.fillText(T.scan, W / 2, 2015);
  ctx.restore();
  return { url, qr };
}

export async function paintPop(canvas, shop, lang) {
  canvas.width = POP_W;
  canvas.height = POP_H;
  const ctx = canvas.getContext("2d");
  if (typeof document !== "undefined" && document.fonts && document.fonts.load) {
    try {
      await document.fonts.load('900 148px "Noto Sans JP"');
      await document.fonts.load('700 36px "Noto Sans JP"');
    } catch { /* 端末のゴシックで描く */ }
  }
  return drawPop(ctx, shop, lang);
}
