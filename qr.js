// 店頭POP用のQR（バイトモード）。外部の画像APIにもCDNにも頼らない。
// 誤り訂正は Q。マスクは8種を採点して一番きれいなものを選ぶ。
const ECC_PER = [
  [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
  [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
];
const NBLOCKS = [
  [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
  [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
  [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],
];
const ECL = { L: { ord: 0, format: 1 }, M: { ord: 1, format: 0 }, Q: { ord: 2, format: 3 }, H: { ord: 3, format: 2 } };
const FORMAT_BY_BITS = { 1: "L", 0: "M", 3: "Q", 2: "H" };

function rawModules(ver) {
  let n = (16 * ver + 128) * ver + 64;
  if (ver >= 2) {
    const num = Math.floor(ver / 7) + 2;
    n -= (25 * num - 10) * num - 55;
    if (ver >= 7) n -= 36;
  }
  return n;
}
function dataCodewords(ver, ecl) {
  return Math.floor(rawModules(ver) / 8) - ECC_PER[ecl.ord][ver] * NBLOCKS[ecl.ord][ver];
}
function rsMul(x, y) {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z;
}
function rsDivisor(degree) {
  const result = [];
  for (let i = 0; i < degree - 1; i++) result.push(0);
  result.push(1);
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < result.length; j++) {
      result[j] = rsMul(result[j], root);
      if (j + 1 < result.length) result[j] ^= result[j + 1];
    }
    root = rsMul(root, 0x02);
  }
  return result;
}
function rsRemainder(data, divisor) {
  const result = divisor.map(() => 0);
  for (const b of data) {
    const factor = b ^ result.shift();
    result.push(0);
    divisor.forEach((coef, i) => { result[i] ^= rsMul(coef, factor); });
  }
  return result;
}
function appendBits(val, len, bb) {
  for (let i = len - 1; i >= 0; i--) bb.push((val >>> i) & 1);
}
function byteCountBits(ver) { return ver < 10 ? 8 : 16; }

function dataBytes(text, ver, ecl) {
  const raw = new TextEncoder().encode(String(text));
  const bb = [];
  appendBits(0b0100, 4, bb);
  appendBits(raw.length, byteCountBits(ver), bb);
  for (const b of raw) appendBits(b, 8, bb);
  const cap = dataCodewords(ver, ecl) * 8;
  appendBits(0, Math.min(4, cap - bb.length), bb);
  appendBits(0, (8 - bb.length % 8) % 8, bb);
  for (let pad = 0xec; bb.length < cap; pad ^= 0xec ^ 0x11) appendBits(pad, 8, bb);
  const out = [];
  for (let i = 0; i < bb.length; i += 8) {
    let v = 0;
    for (let j = 0; j < 8; j++) v = (v << 1) | bb[i + j];
    out.push(v);
  }
  return out;
}
function interleave(data, ver, ecl) {
  const numBlocks = NBLOCKS[ecl.ord][ver];
  const eccLen = ECC_PER[ecl.ord][ver];
  const raw = Math.floor(rawModules(ver) / 8);
  const numShort = numBlocks - raw % numBlocks;
  const shortLen = Math.floor(raw / numBlocks);
  const div = rsDivisor(eccLen);
  const blocks = [];
  let k = 0;
  for (let i = 0; i < numBlocks; i++) {
    const take = shortLen - eccLen + (i < numShort ? 0 : 1);
    const dat = data.slice(k, k + take);
    k += dat.length;
    const ecc = rsRemainder(dat, div);
    if (i < numShort) dat.push(0);
    blocks.push(dat.concat(ecc));
  }
  const result = [];
  for (let i = 0; i < blocks[0].length; i++) {
    blocks.forEach((block, j) => {
      if (i !== shortLen - eccLen || j >= numShort) result.push(block[i]);
    });
  }
  return result;
}
function alignPos(ver, size) {
  if (ver === 1) return [];
  const num = Math.floor(ver / 7) + 2;
  const step = Math.floor((ver * 8 + num * 3 + 5) / (num * 4 - 4)) * 2;
  const result = [6];
  for (let pos = size - 7; result.length < num; pos -= step) result.splice(1, 0, pos);
  return result;
}
function setFn(modules, fn, x, y, dark) {
  modules[y][x] = !!dark;
  fn[y][x] = true;
}
function drawFinder(modules, fn, x, y, size) {
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= size || yy >= size) continue;
      const dist = Math.max(Math.abs(dx), Math.abs(dy));
      setFn(modules, fn, xx, yy, dist !== 2 && dist !== 4);
    }
  }
}
function drawAlign(modules, fn, x, y) {
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) setFn(modules, fn, x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }
}
function formatBits(ecl, mask) {
  const data = (ecl.format << 3) | mask;
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  return ((data << 10) | rem) ^ 0x5412;
}
function drawFormat(modules, fn, size, ecl, mask) {
  const bits = formatBits(ecl, mask);
  const bit = i => ((bits >>> i) & 1) !== 0;
  for (let i = 0; i <= 5; i++) setFn(modules, fn, 8, i, bit(i));
  setFn(modules, fn, 8, 7, bit(6));
  setFn(modules, fn, 8, 8, bit(7));
  setFn(modules, fn, 7, 8, bit(8));
  for (let i = 9; i < 15; i++) setFn(modules, fn, 14 - i, 8, bit(i));
  for (let i = 0; i < 8; i++) setFn(modules, fn, size - 1 - i, 8, bit(i));
  for (let i = 8; i < 15; i++) setFn(modules, fn, 8, size - 15 + i, bit(i));
  setFn(modules, fn, 8, size - 8, true);
}
function drawVersion(modules, fn, ver, size) {
  if (ver < 7) return;
  let rem = ver;
  for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
  const bits = (ver << 12) | rem;
  for (let i = 0; i < 18; i++) {
    const color = ((bits >>> i) & 1) !== 0;
    const a = size - 11 + i % 3;
    const b = Math.floor(i / 3);
    setFn(modules, fn, a, b, color);
    setFn(modules, fn, b, a, color);
  }
}
function drawFunctions(modules, fn, ver) {
  const size = modules.length;
  for (let i = 0; i < size; i++) {
    setFn(modules, fn, 6, i, i % 2 === 0);
    setFn(modules, fn, i, 6, i % 2 === 0);
  }
  drawFinder(modules, fn, 3, 3, size);
  drawFinder(modules, fn, size - 4, 3, size);
  drawFinder(modules, fn, 3, size - 4, size);
  const pos = alignPos(ver, size);
  pos.forEach((x, i) => {
    pos.forEach((y, j) => {
      if (!(i === 0 && j === 0 || i === 0 && j === pos.length - 1 || i === pos.length - 1 && j === 0)) drawAlign(modules, fn, x, y);
    });
  });
  drawFormat(modules, fn, size, ECL.M, 0);
  drawVersion(modules, fn, ver, size);
}
function drawCodewords(modules, fn, data) {
  const size = modules.length;
  let i = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        if (!fn[y][x] && i < data.length * 8) {
          modules[y][x] = ((data[i >>> 3] >>> (7 - (i & 7))) & 1) !== 0;
          i++;
        }
      }
    }
  }
}
function maskInvert(mask, x, y) {
  switch (mask) {
    case 0: return (x + y) % 2 === 0;
    case 1: return y % 2 === 0;
    case 2: return x % 3 === 0;
    case 3: return (x + y) % 3 === 0;
    case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
    case 5: return x * y % 2 + x * y % 3 === 0;
    case 6: return (x * y % 2 + x * y % 3) % 2 === 0;
    default: return ((x + y) % 2 + x * y % 3) % 2 === 0;
  }
}
function applyMask(modules, fn, mask) {
  const size = modules.length;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!fn[y][x] && maskInvert(mask, x, y)) modules[y][x] = !modules[y][x];
    }
  }
}
function finderAdd(len, hist, size) {
  if (hist[0] === 0) len += size;
  hist.pop();
  hist.unshift(len);
}
function finderCount(hist) {
  const n = hist[1];
  const core = n > 0 && hist[2] === n && hist[3] === n * 3 && hist[4] === n && hist[5] === n;
  return (core && hist[0] >= n * 4 && hist[6] >= n ? 1 : 0) + (core && hist[6] >= n * 4 && hist[0] >= n ? 1 : 0);
}
function finderEnd(color, len, hist, size) {
  if (color) { finderAdd(len, hist, size); len = 0; }
  finderAdd(len + size, hist, size);
  return finderCount(hist);
}
function penalty(modules) {
  const size = modules.length;
  let result = 0;
  for (let y = 0; y < size; y++) {
    let color = false, run = 0, hist = [0, 0, 0, 0, 0, 0, 0];
    for (let x = 0; x < size; x++) {
      if (modules[y][x] === color) {
        run++;
        if (run === 5) result += 3;
        else if (run > 5) result++;
      } else {
        finderAdd(run, hist, size);
        if (!color) result += finderCount(hist) * 40;
        color = modules[y][x];
        run = 1;
      }
    }
    result += finderEnd(color, run, hist, size) * 40;
  }
  for (let x = 0; x < size; x++) {
    let color = false, run = 0, hist = [0, 0, 0, 0, 0, 0, 0];
    for (let y = 0; y < size; y++) {
      if (modules[y][x] === color) {
        run++;
        if (run === 5) result += 3;
        else if (run > 5) result++;
      } else {
        finderAdd(run, hist, size);
        if (!color) result += finderCount(hist) * 40;
        color = modules[y][x];
        run = 1;
      }
    }
    result += finderEnd(color, run, hist, size) * 40;
  }
  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
      const c = modules[y][x];
      if (c === modules[y][x + 1] && c === modules[y + 1][x] && c === modules[y + 1][x + 1]) result += 3;
    }
  }
  let dark = 0;
  for (const row of modules) for (const c of row) if (c) dark++;
  const total = size * size;
  const k = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1;
  result += k * 10;
  return result;
}
function blank(size) {
  const modules = [];
  const fn = [];
  for (let y = 0; y < size; y++) {
    modules.push(Array(size).fill(false));
    fn.push(Array(size).fill(false));
  }
  return { modules, fn };
}
function pickVersion(text, ecl) {
  const bytes = new TextEncoder().encode(String(text));
  for (let ver = 1; ver <= 40; ver++) {
    const bits = 4 + byteCountBits(ver) + bytes.length * 8;
    if (bits <= dataCodewords(ver, ecl) * 8) return ver;
  }
  throw new RangeError("Data too long");
}

export function makeQr(text, opts = {}) {
  const ecl = ECL[opts.ecc || "Q"] || ECL.Q;
  const ver = pickVersion(text, ecl);
  const size = ver * 4 + 17;
  const { modules, fn } = blank(size);
  drawFunctions(modules, fn, ver);
  drawCodewords(modules, fn, interleave(dataBytes(text, ver, ecl), ver, ecl));
  let best = 0, bestScore = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    applyMask(modules, fn, mask);
    drawFormat(modules, fn, size, ecl, mask);
    const score = penalty(modules);
    if (score < bestScore) { best = mask; bestScore = score; }
    applyMask(modules, fn, mask);
  }
  applyMask(modules, fn, best);
  drawFormat(modules, fn, size, ecl, best);
  const flat = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (modules[y][x]) flat[y * size + x] = 1;
  return { version: ver, size, ecc: FORMAT_BY_BITS[ecl.format], mask: best, modules: flat };
}

function gridFrom(qr) {
  const size = qr.size;
  const modules = [];
  for (let y = 0; y < size; y++) {
    const row = [];
    for (let x = 0; x < size; x++) row.push(qr.modules[y * size + x] === 1);
    modules.push(row);
  }
  return modules;
}
function readFormat(modules) {
  const bit = (x, y) => modules[y][x] ? 1 : 0;
  let bits = 0;
  const put = (i, x, y) => { if (bit(x, y)) bits |= 1 << i; };
  for (let i = 0; i <= 5; i++) put(i, 8, i);
  put(6, 8, 7);
  put(7, 8, 8);
  put(8, 7, 8);
  for (let i = 9; i < 15; i++) put(i, 14 - i, 8);
  const raw = bits ^ 0x5412;
  const data = raw >>> 10;
  return { mask: data & 7, ecc: FORMAT_BY_BITS[data >>> 3] };
}
function readCodewords(modules, fn) {
  const size = modules.length;
  const bits = [];
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        if (!fn[y][x]) bits.push(modules[y][x] ? 1 : 0);
      }
    }
  }
  const ver = (size - 17) / 4;
  const n = Math.floor(rawModules(ver) / 8);
  const bytes = [];
  for (let i = 0; i < n; i++) {
    let v = 0;
    for (let b = 0; b < 8; b++) v = (v << 1) | (bits[i * 8 + b] || 0);
    bytes.push(v);
  }
  return bytes;
}
function deinterleave(all, ver, ecl) {
  const numBlocks = NBLOCKS[ecl.ord][ver];
  const eccLen = ECC_PER[ecl.ord][ver];
  const raw = Math.floor(rawModules(ver) / 8);
  const numShort = numBlocks - raw % numBlocks;
  const shortLen = Math.floor(raw / numBlocks);
  const lens = [];
  for (let i = 0; i < numBlocks; i++) lens.push(shortLen - eccLen + (i < numShort ? 0 : 1));
  const data = lens.map(n => new Array(n));
  let p = 0;
  const max = Math.max(...lens);
  for (let i = 0; i < max; i++) {
    for (let j = 0; j < numBlocks; j++) if (i < lens[j]) data[j][i] = all[p++];
  }
  return data.flat();
}
function takeBits(bytes, at, len) {
  let v = 0;
  for (let i = 0; i < len; i++) {
    const p = at + i;
    v = (v << 1) | ((bytes[p >> 3] >> (7 - (p & 7))) & 1);
  }
  return v;
}

// 生成した行列を、書き込みとは別の手順で読み戻す。
export function decodeQr(qr) {
  const size = qr.size;
  const ver = (size - 17) / 4;
  const modules = gridFrom(qr);
  const fmt = readFormat(modules);
  const ecl = ECL[fmt.ecc];
  if (!ecl || !Number.isInteger(ver)) throw new Error("bad qr");
  const { fn } = blank(size);
  drawFunctions(Array.from({ length: size }, () => Array(size).fill(false)), fn, ver);
  applyMask(modules, fn, fmt.mask);
  const data = deinterleave(readCodewords(modules, fn), ver, ecl);
  let at = 0;
  const mode = takeBits(data, at, 4); at += 4;
  if (mode !== 0b0100) throw new Error("not byte mode");
  const len = takeBits(data, at, byteCountBits(ver)); at += byteCountBits(ver);
  const bytes = [];
  for (let i = 0; i < len; i++) { bytes.push(takeBits(data, at, 8)); at += 8; }
  return new TextDecoder().decode(Uint8Array.from(bytes));
}

export function qrSvg(qr, margin = 2) {
  const n = qr.size + margin * 2;
  let d = "";
  for (let y = 0; y < qr.size; y++) {
    for (let x = 0; x < qr.size; x++) {
      if (qr.modules[y * qr.size + x]) d += `M${x + margin} ${y + margin}h1v1h-1z`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path fill="#000" d="${d}"/></svg>`;
}
