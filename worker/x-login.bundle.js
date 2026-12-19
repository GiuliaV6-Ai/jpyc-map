// node_modules/@noble/hashes/esm/crypto.js
var crypto2 = typeof globalThis === "object" && "crypto" in globalThis ? globalThis.crypto : void 0;

// node_modules/@noble/hashes/esm/utils.js
function isBytes(a) {
  return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array";
}
function anumber(n) {
  if (!Number.isSafeInteger(n) || n < 0)
    throw new Error("positive integer expected, got " + n);
}
function abytes(b, ...lengths) {
  if (!isBytes(b))
    throw new Error("Uint8Array expected");
  if (lengths.length > 0 && !lengths.includes(b.length))
    throw new Error("Uint8Array expected of length " + lengths + ", got length=" + b.length);
}
function ahash(h) {
  if (typeof h !== "function" || typeof h.create !== "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  anumber(h.outputLen);
  anumber(h.blockLen);
}
function aexists(instance, checkFinished = true) {
  if (instance.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (checkFinished && instance.finished)
    throw new Error("Hash#digest() has already been called");
}
function aoutput(out, instance) {
  abytes(out);
  const min = instance.outputLen;
  if (out.length < min) {
    throw new Error("digestInto() expects output buffer of length at least " + min);
  }
}
function u32(arr) {
  return new Uint32Array(arr.buffer, arr.byteOffset, Math.floor(arr.byteLength / 4));
}
function clean(...arrays) {
  for (let i = 0; i < arrays.length; i++) {
    arrays[i].fill(0);
  }
}
function createView(arr) {
  return new DataView(arr.buffer, arr.byteOffset, arr.byteLength);
}
function rotr(word, shift) {
  return word << 32 - shift | word >>> shift;
}
var isLE = /* @__PURE__ */ (() => new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68)();
function byteSwap(word) {
  return word << 24 & 4278190080 | word << 8 & 16711680 | word >>> 8 & 65280 | word >>> 24 & 255;
}
function byteSwap32(arr) {
  for (let i = 0; i < arr.length; i++) {
    arr[i] = byteSwap(arr[i]);
  }
  return arr;
}
var swap32IfBE = isLE ? (u) => u : byteSwap32;
var hasHexBuiltin = /* @__PURE__ */ (() => (
  // @ts-ignore
  typeof Uint8Array.from([]).toHex === "function" && typeof Uint8Array.fromHex === "function"
))();
var hexes = /* @__PURE__ */ Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, "0"));
function bytesToHex(bytes) {
  abytes(bytes);
  if (hasHexBuiltin)
    return bytes.toHex();
  let hex = "";
  for (let i = 0; i < bytes.length; i++) {
    hex += hexes[bytes[i]];
  }
  return hex;
}
var asciis = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function asciiToBase16(ch) {
  if (ch >= asciis._0 && ch <= asciis._9)
    return ch - asciis._0;
  if (ch >= asciis.A && ch <= asciis.F)
    return ch - (asciis.A - 10);
  if (ch >= asciis.a && ch <= asciis.f)
    return ch - (asciis.a - 10);
  return;
}
function hexToBytes(hex) {
  if (typeof hex !== "string")
    throw new Error("hex string expected, got " + typeof hex);
  if (hasHexBuiltin)
    return Uint8Array.fromHex(hex);
  const hl = hex.length;
  const al = hl / 2;
  if (hl % 2)
    throw new Error("hex string expected, got unpadded hex of length " + hl);
  const array = new Uint8Array(al);
  for (let ai = 0, hi = 0; ai < al; ai++, hi += 2) {
    const n1 = asciiToBase16(hex.charCodeAt(hi));
    const n2 = asciiToBase16(hex.charCodeAt(hi + 1));
    if (n1 === void 0 || n2 === void 0) {
      const char = hex[hi] + hex[hi + 1];
      throw new Error('hex string expected, got non-hex character "' + char + '" at index ' + hi);
    }
    array[ai] = n1 * 16 + n2;
  }
  return array;
}
function utf8ToBytes(str) {
  if (typeof str !== "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(str));
}
function toBytes(data) {
  if (typeof data === "string")
    data = utf8ToBytes(data);
  abytes(data);
  return data;
}
function concatBytes(...arrays) {
  let sum = 0;
  for (let i = 0; i < arrays.length; i++) {
    const a = arrays[i];
    abytes(a);
    sum += a.length;
  }
  const res = new Uint8Array(sum);
  for (let i = 0, pad = 0; i < arrays.length; i++) {
    const a = arrays[i];
    res.set(a, pad);
    pad += a.length;
  }
  return res;
}
var Hash = class {
};
function createHasher(hashCons) {
  const hashC = (msg) => hashCons().update(toBytes(msg)).digest();
  const tmp = hashCons();
  hashC.outputLen = tmp.outputLen;
  hashC.blockLen = tmp.blockLen;
  hashC.create = () => hashCons();
  return hashC;
}
function randomBytes(bytesLength = 32) {
  if (crypto2 && typeof crypto2.getRandomValues === "function") {
    return crypto2.getRandomValues(new Uint8Array(bytesLength));
  }
  if (crypto2 && typeof crypto2.randomBytes === "function") {
    return Uint8Array.from(crypto2.randomBytes(bytesLength));
  }
  throw new Error("crypto.getRandomValues must be defined");
}

// node_modules/@noble/hashes/esm/_md.js
function setBigUint64(view, byteOffset, value, isLE2) {
  if (typeof view.setBigUint64 === "function")
    return view.setBigUint64(byteOffset, value, isLE2);
  const _32n2 = BigInt(32);
  const _u32_max = BigInt(4294967295);
  const wh = Number(value >> _32n2 & _u32_max);
  const wl = Number(value & _u32_max);
  const h = isLE2 ? 4 : 0;
  const l = isLE2 ? 0 : 4;
  view.setUint32(byteOffset + h, wh, isLE2);
  view.setUint32(byteOffset + l, wl, isLE2);
}
function Chi(a, b, c) {
  return a & b ^ ~a & c;
}
function Maj(a, b, c) {
  return a & b ^ a & c ^ b & c;
}
var HashMD = class extends Hash {
  constructor(blockLen, outputLen, padOffset, isLE2) {
    super();
    this.finished = false;
    this.length = 0;
    this.pos = 0;
    this.destroyed = false;
    this.blockLen = blockLen;
    this.outputLen = outputLen;
    this.padOffset = padOffset;
    this.isLE = isLE2;
    this.buffer = new Uint8Array(blockLen);
    this.view = createView(this.buffer);
  }
  update(data) {
    aexists(this);
    data = toBytes(data);
    abytes(data);
    const { view, buffer, blockLen } = this;
    const len = data.length;
    for (let pos = 0; pos < len; ) {
      const take = Math.min(blockLen - this.pos, len - pos);
      if (take === blockLen) {
        const dataView = createView(data);
        for (; blockLen <= len - pos; pos += blockLen)
          this.process(dataView, pos);
        continue;
      }
      buffer.set(data.subarray(pos, pos + take), this.pos);
      this.pos += take;
      pos += take;
      if (this.pos === blockLen) {
        this.process(view, 0);
        this.pos = 0;
      }
    }
    this.length += data.length;
    this.roundClean();
    return this;
  }
  digestInto(out) {
    aexists(this);
    aoutput(out, this);
    this.finished = true;
    const { buffer, view, blockLen, isLE: isLE2 } = this;
    let { pos } = this;
    buffer[pos++] = 128;
    clean(this.buffer.subarray(pos));
    if (this.padOffset > blockLen - pos) {
      this.process(view, 0);
      pos = 0;
    }
    for (let i = pos; i < blockLen; i++)
      buffer[i] = 0;
    setBigUint64(view, blockLen - 8, BigInt(this.length * 8), isLE2);
    this.process(view, 0);
    const oview = createView(out);
    const len = this.outputLen;
    if (len % 4)
      throw new Error("_sha2: outputLen should be aligned to 32bit");
    const outLen = len / 4;
    const state = this.get();
    if (outLen > state.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let i = 0; i < outLen; i++)
      oview.setUint32(4 * i, state[i], isLE2);
  }
  digest() {
    const { buffer, outputLen } = this;
    this.digestInto(buffer);
    const res = buffer.slice(0, outputLen);
    this.destroy();
    return res;
  }
  _cloneInto(to) {
    to || (to = new this.constructor());
    to.set(...this.get());
    const { blockLen, buffer, length, finished, destroyed, pos } = this;
    to.destroyed = destroyed;
    to.finished = finished;
    to.length = length;
    to.pos = pos;
    if (length % blockLen)
      to.buffer.set(buffer);
    return to;
  }
  clone() {
    return this._cloneInto();
  }
};
var SHA256_IV = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]);

// node_modules/@noble/hashes/esm/_u64.js
var U32_MASK64 = /* @__PURE__ */ BigInt(2 ** 32 - 1);
var _32n = /* @__PURE__ */ BigInt(32);
function fromBig(n, le = false) {
  if (le)
    return { h: Number(n & U32_MASK64), l: Number(n >> _32n & U32_MASK64) };
  return { h: Number(n >> _32n & U32_MASK64) | 0, l: Number(n & U32_MASK64) | 0 };
}
function split(lst, le = false) {
  const len = lst.length;
  let Ah = new Uint32Array(len);
  let Al = new Uint32Array(len);
  for (let i = 0; i < len; i++) {
    const { h, l } = fromBig(lst[i], le);
    [Ah[i], Al[i]] = [h, l];
  }
  return [Ah, Al];
}
var rotlSH = (h, l, s) => h << s | l >>> 32 - s;
var rotlSL = (h, l, s) => l << s | h >>> 32 - s;
var rotlBH = (h, l, s) => l << s - 32 | h >>> 64 - s;
var rotlBL = (h, l, s) => h << s - 32 | l >>> 64 - s;

// node_modules/@noble/hashes/esm/sha2.js
var SHA256_K = /* @__PURE__ */ Uint32Array.from([
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
]);
var SHA256_W = /* @__PURE__ */ new Uint32Array(64);
var SHA256 = class extends HashMD {
  constructor(outputLen = 32) {
    super(64, outputLen, 8, false);
    this.A = SHA256_IV[0] | 0;
    this.B = SHA256_IV[1] | 0;
    this.C = SHA256_IV[2] | 0;
    this.D = SHA256_IV[3] | 0;
    this.E = SHA256_IV[4] | 0;
    this.F = SHA256_IV[5] | 0;
    this.G = SHA256_IV[6] | 0;
    this.H = SHA256_IV[7] | 0;
  }
  get() {
    const { A, B, C, D, E, F, G, H } = this;
    return [A, B, C, D, E, F, G, H];
  }
  // prettier-ignore
  set(A, B, C, D, E, F, G, H) {
    this.A = A | 0;
    this.B = B | 0;
    this.C = C | 0;
    this.D = D | 0;
    this.E = E | 0;
    this.F = F | 0;
    this.G = G | 0;
    this.H = H | 0;
  }
  process(view, offset) {
    for (let i = 0; i < 16; i++, offset += 4)
      SHA256_W[i] = view.getUint32(offset, false);
    for (let i = 16; i < 64; i++) {
      const W15 = SHA256_W[i - 15];
      const W2 = SHA256_W[i - 2];
      const s0 = rotr(W15, 7) ^ rotr(W15, 18) ^ W15 >>> 3;
      const s1 = rotr(W2, 17) ^ rotr(W2, 19) ^ W2 >>> 10;
      SHA256_W[i] = s1 + SHA256_W[i - 7] + s0 + SHA256_W[i - 16] | 0;
    }
    let { A, B, C, D, E, F, G, H } = this;
    for (let i = 0; i < 64; i++) {
      const sigma1 = rotr(E, 6) ^ rotr(E, 11) ^ rotr(E, 25);
      const T1 = H + sigma1 + Chi(E, F, G) + SHA256_K[i] + SHA256_W[i] | 0;
      const sigma0 = rotr(A, 2) ^ rotr(A, 13) ^ rotr(A, 22);
      const T2 = sigma0 + Maj(A, B, C) | 0;
      H = G;
      G = F;
      F = E;
      E = D + T1 | 0;
      D = C;
      C = B;
      B = A;
      A = T1 + T2 | 0;
    }
    A = A + this.A | 0;
    B = B + this.B | 0;
    C = C + this.C | 0;
    D = D + this.D | 0;
    E = E + this.E | 0;
    F = F + this.F | 0;
    G = G + this.G | 0;
    H = H + this.H | 0;
    this.set(A, B, C, D, E, F, G, H);
  }
  roundClean() {
    clean(SHA256_W);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0);
    clean(this.buffer);
  }
};
var sha256 = /* @__PURE__ */ createHasher(() => new SHA256());

// node_modules/@noble/hashes/esm/hmac.js
var HMAC = class extends Hash {
  constructor(hash, _key) {
    super();
    this.finished = false;
    this.destroyed = false;
    ahash(hash);
    const key = toBytes(_key);
    this.iHash = hash.create();
    if (typeof this.iHash.update !== "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen;
    this.outputLen = this.iHash.outputLen;
    const blockLen = this.blockLen;
    const pad = new Uint8Array(blockLen);
    pad.set(key.length > blockLen ? hash.create().update(key).digest() : key);
    for (let i = 0; i < pad.length; i++)
      pad[i] ^= 54;
    this.iHash.update(pad);
    this.oHash = hash.create();
    for (let i = 0; i < pad.length; i++)
      pad[i] ^= 54 ^ 92;
    this.oHash.update(pad);
    clean(pad);
  }
  update(buf) {
    aexists(this);
    this.iHash.update(buf);
    return this;
  }
  digestInto(out) {
    aexists(this);
    abytes(out, this.outputLen);
    this.finished = true;
    this.iHash.digestInto(out);
    this.oHash.update(out);
    this.oHash.digestInto(out);
    this.destroy();
  }
  digest() {
    const out = new Uint8Array(this.oHash.outputLen);
    this.digestInto(out);
    return out;
  }
  _cloneInto(to) {
    to || (to = Object.create(Object.getPrototypeOf(this), {}));
    const { oHash, iHash, finished, destroyed, blockLen, outputLen } = this;
    to = to;
    to.finished = finished;
    to.destroyed = destroyed;
    to.blockLen = blockLen;
    to.outputLen = outputLen;
    to.oHash = oHash._cloneInto(to.oHash);
    to.iHash = iHash._cloneInto(to.iHash);
    return to;
  }
  clone() {
    return this._cloneInto();
  }
  destroy() {
    this.destroyed = true;
    this.oHash.destroy();
    this.iHash.destroy();
  }
};
var hmac = (hash, key, message) => new HMAC(hash, key).update(message).digest();
hmac.create = (hash, key) => new HMAC(hash, key);

// node_modules/@noble/curves/esm/utils.js
var _0n = /* @__PURE__ */ BigInt(0);
var _1n = /* @__PURE__ */ BigInt(1);
function _abool2(value, title = "") {
  if (typeof value !== "boolean") {
    const prefix = title && `"${title}"`;
    throw new Error(prefix + "expected boolean, got type=" + typeof value);
  }
  return value;
}
function _abytes2(value, length, title = "") {
  const bytes = isBytes(value);
  const len = value?.length;
  const needsLen = length !== void 0;
  if (!bytes || needsLen && len !== length) {
    const prefix = title && `"${title}" `;
    const ofLen = needsLen ? ` of length ${length}` : "";
    const got = bytes ? `length=${len}` : `type=${typeof value}`;
    throw new Error(prefix + "expected Uint8Array" + ofLen + ", got " + got);
  }
  return value;
}
function numberToHexUnpadded(num) {
  const hex = num.toString(16);
  return hex.length & 1 ? "0" + hex : hex;
}
function hexToNumber(hex) {
  if (typeof hex !== "string")
    throw new Error("hex string expected, got " + typeof hex);
  return hex === "" ? _0n : BigInt("0x" + hex);
}
function bytesToNumberBE(bytes) {
  return hexToNumber(bytesToHex(bytes));
}
function bytesToNumberLE(bytes) {
  abytes(bytes);
  return hexToNumber(bytesToHex(Uint8Array.from(bytes).reverse()));
}
function numberToBytesBE(n, len) {
  return hexToBytes(n.toString(16).padStart(len * 2, "0"));
}
function numberToBytesLE(n, len) {
  return numberToBytesBE(n, len).reverse();
}
function ensureBytes(title, hex, expectedLength) {
  let res;
  if (typeof hex === "string") {
    try {
      res = hexToBytes(hex);
    } catch (e) {
      throw new Error(title + " must be hex string or Uint8Array, cause: " + e);
    }
  } else if (isBytes(hex)) {
    res = Uint8Array.from(hex);
  } else {
    throw new Error(title + " must be hex string or Uint8Array");
  }
  const len = res.length;
  if (typeof expectedLength === "number" && len !== expectedLength)
    throw new Error(title + " of length " + expectedLength + " expected, got " + len);
  return res;
}
var isPosBig = (n) => typeof n === "bigint" && _0n <= n;
function inRange(n, min, max) {
  return isPosBig(n) && isPosBig(min) && isPosBig(max) && min <= n && n < max;
}
function aInRange(title, n, min, max) {
  if (!inRange(n, min, max))
    throw new Error("expected valid " + title + ": " + min + " <= n < " + max + ", got " + n);
}
function bitLen(n) {
  let len;
  for (len = 0; n > _0n; n >>= _1n, len += 1)
    ;
  return len;
}
var bitMask = (n) => (_1n << BigInt(n)) - _1n;
function createHmacDrbg(hashLen, qByteLen, hmacFn) {
  if (typeof hashLen !== "number" || hashLen < 2)
    throw new Error("hashLen must be a number");
  if (typeof qByteLen !== "number" || qByteLen < 2)
    throw new Error("qByteLen must be a number");
  if (typeof hmacFn !== "function")
    throw new Error("hmacFn must be a function");
  const u8n = (len) => new Uint8Array(len);
  const u8of = (byte) => Uint8Array.of(byte);
  let v = u8n(hashLen);
  let k = u8n(hashLen);
  let i = 0;
  const reset = () => {
    v.fill(1);
    k.fill(0);
    i = 0;
  };
  const h = (...b) => hmacFn(k, v, ...b);
  const reseed = (seed = u8n(0)) => {
    k = h(u8of(0), seed);
    v = h();
    if (seed.length === 0)
      return;
    k = h(u8of(1), seed);
    v = h();
  };
  const gen2 = () => {
    if (i++ >= 1e3)
      throw new Error("drbg: tried 1000 values");
    let len = 0;
    const out = [];
    while (len < qByteLen) {
      v = h();
      const sl = v.slice();
      out.push(sl);
      len += v.length;
    }
    return concatBytes(...out);
  };
  const genUntil = (seed, pred) => {
    reset();
    reseed(seed);
    let res = void 0;
    while (!(res = pred(gen2())))
      reseed();
    reset();
    return res;
  };
  return genUntil;
}
function _validateObject(object, fields, optFields = {}) {
  if (!object || typeof object !== "object")
    throw new Error("expected valid options object");
  function checkField(fieldName, expectedType, isOpt) {
    const val = object[fieldName];
    if (isOpt && val === void 0)
      return;
    const current = typeof val;
    if (current !== expectedType || val === null)
      throw new Error(`param "${fieldName}" is invalid: expected ${expectedType}, got ${current}`);
  }
  Object.entries(fields).forEach(([k, v]) => checkField(k, v, false));
  Object.entries(optFields).forEach(([k, v]) => checkField(k, v, true));
}
function memoized(fn) {
  const map = /* @__PURE__ */ new WeakMap();
  return (arg, ...args) => {
    const val = map.get(arg);
    if (val !== void 0)
      return val;
    const computed = fn(arg, ...args);
    map.set(arg, computed);
    return computed;
  };
}

// node_modules/@noble/curves/esm/abstract/modular.js
var _0n2 = BigInt(0);
var _1n2 = BigInt(1);
var _2n = /* @__PURE__ */ BigInt(2);
var _3n = /* @__PURE__ */ BigInt(3);
var _4n = /* @__PURE__ */ BigInt(4);
var _5n = /* @__PURE__ */ BigInt(5);
var _7n = /* @__PURE__ */ BigInt(7);
var _8n = /* @__PURE__ */ BigInt(8);
var _9n = /* @__PURE__ */ BigInt(9);
var _16n = /* @__PURE__ */ BigInt(16);
function mod(a, b) {
  const result = a % b;
  return result >= _0n2 ? result : b + result;
}
function pow2(x, power, modulo) {
  let res = x;
  while (power-- > _0n2) {
    res *= res;
    res %= modulo;
  }
  return res;
}
function invert(number, modulo) {
  if (number === _0n2)
    throw new Error("invert: expected non-zero number");
  if (modulo <= _0n2)
    throw new Error("invert: expected positive modulus, got " + modulo);
  let a = mod(number, modulo);
  let b = modulo;
  let x = _0n2, y = _1n2, u = _1n2, v = _0n2;
  while (a !== _0n2) {
    const q = b / a;
    const r = b % a;
    const m = x - u * q;
    const n = y - v * q;
    b = a, a = r, x = u, y = v, u = m, v = n;
  }
  const gcd = b;
  if (gcd !== _1n2)
    throw new Error("invert: does not exist");
  return mod(x, modulo);
}
function assertIsSquare(Fp, root, n) {
  if (!Fp.eql(Fp.sqr(root), n))
    throw new Error("Cannot find square root");
}
function sqrt3mod4(Fp, n) {
  const p1div4 = (Fp.ORDER + _1n2) / _4n;
  const root = Fp.pow(n, p1div4);
  assertIsSquare(Fp, root, n);
  return root;
}
function sqrt5mod8(Fp, n) {
  const p5div8 = (Fp.ORDER - _5n) / _8n;
  const n2 = Fp.mul(n, _2n);
  const v = Fp.pow(n2, p5div8);
  const nv = Fp.mul(n, v);
  const i = Fp.mul(Fp.mul(nv, _2n), v);
  const root = Fp.mul(nv, Fp.sub(i, Fp.ONE));
  assertIsSquare(Fp, root, n);
  return root;
}
function sqrt9mod16(P) {
  const Fp_ = Field(P);
  const tn = tonelliShanks(P);
  const c1 = tn(Fp_, Fp_.neg(Fp_.ONE));
  const c2 = tn(Fp_, c1);
  const c3 = tn(Fp_, Fp_.neg(c1));
  const c4 = (P + _7n) / _16n;
  return (Fp, n) => {
    let tv1 = Fp.pow(n, c4);
    let tv2 = Fp.mul(tv1, c1);
    const tv3 = Fp.mul(tv1, c2);
    const tv4 = Fp.mul(tv1, c3);
    const e1 = Fp.eql(Fp.sqr(tv2), n);
    const e2 = Fp.eql(Fp.sqr(tv3), n);
    tv1 = Fp.cmov(tv1, tv2, e1);
    tv2 = Fp.cmov(tv4, tv3, e2);
    const e3 = Fp.eql(Fp.sqr(tv2), n);
    const root = Fp.cmov(tv1, tv2, e3);
    assertIsSquare(Fp, root, n);
    return root;
  };
}
function tonelliShanks(P) {
  if (P < _3n)
    throw new Error("sqrt is not defined for small field");
  let Q = P - _1n2;
  let S = 0;
  while (Q % _2n === _0n2) {
    Q /= _2n;
    S++;
  }
  let Z = _2n;
  const _Fp = Field(P);
  while (FpLegendre(_Fp, Z) === 1) {
    if (Z++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  }
  if (S === 1)
    return sqrt3mod4;
  let cc = _Fp.pow(Z, Q);
  const Q1div2 = (Q + _1n2) / _2n;
  return function tonelliSlow(Fp, n) {
    if (Fp.is0(n))
      return n;
    if (FpLegendre(Fp, n) !== 1)
      throw new Error("Cannot find square root");
    let M = S;
    let c = Fp.mul(Fp.ONE, cc);
    let t = Fp.pow(n, Q);
    let R = Fp.pow(n, Q1div2);
    while (!Fp.eql(t, Fp.ONE)) {
      if (Fp.is0(t))
        return Fp.ZERO;
      let i = 1;
      let t_tmp = Fp.sqr(t);
      while (!Fp.eql(t_tmp, Fp.ONE)) {
        i++;
        t_tmp = Fp.sqr(t_tmp);
        if (i === M)
          throw new Error("Cannot find square root");
      }
      const exponent = _1n2 << BigInt(M - i - 1);
      const b = Fp.pow(c, exponent);
      M = i;
      c = Fp.sqr(b);
      t = Fp.mul(t, c);
      R = Fp.mul(R, b);
    }
    return R;
  };
}
function FpSqrt(P) {
  if (P % _4n === _3n)
    return sqrt3mod4;
  if (P % _8n === _5n)
    return sqrt5mod8;
  if (P % _16n === _9n)
    return sqrt9mod16(P);
  return tonelliShanks(P);
}
var FIELD_FIELDS = [
  "create",
  "isValid",
  "is0",
  "neg",
  "inv",
  "sqrt",
  "sqr",
  "eql",
  "add",
  "sub",
  "mul",
  "pow",
  "div",
  "addN",
  "subN",
  "mulN",
  "sqrN"
];
function validateField(field) {
  const initial = {
    ORDER: "bigint",
    MASK: "bigint",
    BYTES: "number",
    BITS: "number"
  };
  const opts = FIELD_FIELDS.reduce((map, val) => {
    map[val] = "function";
    return map;
  }, initial);
  _validateObject(field, opts);
  return field;
}
function FpPow(Fp, num, power) {
  if (power < _0n2)
    throw new Error("invalid exponent, negatives unsupported");
  if (power === _0n2)
    return Fp.ONE;
  if (power === _1n2)
    return num;
  let p = Fp.ONE;
  let d = num;
  while (power > _0n2) {
    if (power & _1n2)
      p = Fp.mul(p, d);
    d = Fp.sqr(d);
    power >>= _1n2;
  }
  return p;
}
function FpInvertBatch(Fp, nums, passZero = false) {
  const inverted = new Array(nums.length).fill(passZero ? Fp.ZERO : void 0);
  const multipliedAcc = nums.reduce((acc, num, i) => {
    if (Fp.is0(num))
      return acc;
    inverted[i] = acc;
    return Fp.mul(acc, num);
  }, Fp.ONE);
  const invertedAcc = Fp.inv(multipliedAcc);
  nums.reduceRight((acc, num, i) => {
    if (Fp.is0(num))
      return acc;
    inverted[i] = Fp.mul(acc, inverted[i]);
    return Fp.mul(acc, num);
  }, invertedAcc);
  return inverted;
}
function FpLegendre(Fp, n) {
  const p1mod2 = (Fp.ORDER - _1n2) / _2n;
  const powered = Fp.pow(n, p1mod2);
  const yes = Fp.eql(powered, Fp.ONE);
  const zero = Fp.eql(powered, Fp.ZERO);
  const no = Fp.eql(powered, Fp.neg(Fp.ONE));
  if (!yes && !zero && !no)
    throw new Error("invalid Legendre symbol result");
  return yes ? 1 : zero ? 0 : -1;
}
function nLength(n, nBitLength) {
  if (nBitLength !== void 0)
    anumber(nBitLength);
  const _nBitLength = nBitLength !== void 0 ? nBitLength : n.toString(2).length;
  const nByteLength = Math.ceil(_nBitLength / 8);
  return { nBitLength: _nBitLength, nByteLength };
}
function Field(ORDER, bitLenOrOpts, isLE2 = false, opts = {}) {
  if (ORDER <= _0n2)
    throw new Error("invalid field: expected ORDER > 0, got " + ORDER);
  let _nbitLength = void 0;
  let _sqrt = void 0;
  let modFromBytes = false;
  let allowedLengths = void 0;
  if (typeof bitLenOrOpts === "object" && bitLenOrOpts != null) {
    if (opts.sqrt || isLE2)
      throw new Error("cannot specify opts in two arguments");
    const _opts = bitLenOrOpts;
    if (_opts.BITS)
      _nbitLength = _opts.BITS;
    if (_opts.sqrt)
      _sqrt = _opts.sqrt;
    if (typeof _opts.isLE === "boolean")
      isLE2 = _opts.isLE;
    if (typeof _opts.modFromBytes === "boolean")
      modFromBytes = _opts.modFromBytes;
    allowedLengths = _opts.allowedLengths;
  } else {
    if (typeof bitLenOrOpts === "number")
      _nbitLength = bitLenOrOpts;
    if (opts.sqrt)
      _sqrt = opts.sqrt;
  }
  const { nBitLength: BITS, nByteLength: BYTES } = nLength(ORDER, _nbitLength);
  if (BYTES > 2048)
    throw new Error("invalid field: expected ORDER of <= 2048 bytes");
  let sqrtP;
  const f = Object.freeze({
    ORDER,
    isLE: isLE2,
    BITS,
    BYTES,
    MASK: bitMask(BITS),
    ZERO: _0n2,
    ONE: _1n2,
    allowedLengths,
    create: (num) => mod(num, ORDER),
    isValid: (num) => {
      if (typeof num !== "bigint")
        throw new Error("invalid field element: expected bigint, got " + typeof num);
      return _0n2 <= num && num < ORDER;
    },
    is0: (num) => num === _0n2,
    // is valid and invertible
    isValidNot0: (num) => !f.is0(num) && f.isValid(num),
    isOdd: (num) => (num & _1n2) === _1n2,
    neg: (num) => mod(-num, ORDER),
    eql: (lhs, rhs) => lhs === rhs,
    sqr: (num) => mod(num * num, ORDER),
    add: (lhs, rhs) => mod(lhs + rhs, ORDER),
    sub: (lhs, rhs) => mod(lhs - rhs, ORDER),
    mul: (lhs, rhs) => mod(lhs * rhs, ORDER),
    pow: (num, power) => FpPow(f, num, power),
    div: (lhs, rhs) => mod(lhs * invert(rhs, ORDER), ORDER),
    // Same as above, but doesn't normalize
    sqrN: (num) => num * num,
    addN: (lhs, rhs) => lhs + rhs,
    subN: (lhs, rhs) => lhs - rhs,
    mulN: (lhs, rhs) => lhs * rhs,
    inv: (num) => invert(num, ORDER),
    sqrt: _sqrt || ((n) => {
      if (!sqrtP)
        sqrtP = FpSqrt(ORDER);
      return sqrtP(f, n);
    }),
    toBytes: (num) => isLE2 ? numberToBytesLE(num, BYTES) : numberToBytesBE(num, BYTES),
    fromBytes: (bytes, skipValidation = true) => {
      if (allowedLengths) {
        if (!allowedLengths.includes(bytes.length) || bytes.length > BYTES) {
          throw new Error("Field.fromBytes: expected " + allowedLengths + " bytes, got " + bytes.length);
        }
        const padded = new Uint8Array(BYTES);
        padded.set(bytes, isLE2 ? 0 : padded.length - bytes.length);
        bytes = padded;
      }
      if (bytes.length !== BYTES)
        throw new Error("Field.fromBytes: expected " + BYTES + " bytes, got " + bytes.length);
      let scalar = isLE2 ? bytesToNumberLE(bytes) : bytesToNumberBE(bytes);
      if (modFromBytes)
        scalar = mod(scalar, ORDER);
      if (!skipValidation) {
        if (!f.isValid(scalar))
          throw new Error("invalid field element: outside of range 0..ORDER");
      }
      return scalar;
    },
    // TODO: we don't need it here, move out to separate fn
    invertBatch: (lst) => FpInvertBatch(f, lst),
    // We can't move this out because Fp6, Fp12 implement it
    // and it's unclear what to return in there.
    cmov: (a, b, c) => c ? b : a
  });
  return Object.freeze(f);
}
function getFieldBytesLength(fieldOrder) {
  if (typeof fieldOrder !== "bigint")
    throw new Error("field order must be bigint");
  const bitLength = fieldOrder.toString(2).length;
  return Math.ceil(bitLength / 8);
}
function getMinHashLength(fieldOrder) {
  const length = getFieldBytesLength(fieldOrder);
  return length + Math.ceil(length / 2);
}
function mapHashToField(key, fieldOrder, isLE2 = false) {
  const len = key.length;
  const fieldLen = getFieldBytesLength(fieldOrder);
  const minLen = getMinHashLength(fieldOrder);
  if (len < 16 || len < minLen || len > 1024)
    throw new Error("expected " + minLen + "-1024 bytes of input, got " + len);
  const num = isLE2 ? bytesToNumberLE(key) : bytesToNumberBE(key);
  const reduced = mod(num, fieldOrder - _1n2) + _1n2;
  return isLE2 ? numberToBytesLE(reduced, fieldLen) : numberToBytesBE(reduced, fieldLen);
}

// node_modules/@noble/curves/esm/abstract/curve.js
var _0n3 = BigInt(0);
var _1n3 = BigInt(1);
function negateCt(condition, item) {
  const neg = item.negate();
  return condition ? neg : item;
}
function normalizeZ(c, points) {
  const invertedZs = FpInvertBatch(c.Fp, points.map((p) => p.Z));
  return points.map((p, i) => c.fromAffine(p.toAffine(invertedZs[i])));
}
function validateW(W, bits) {
  if (!Number.isSafeInteger(W) || W <= 0 || W > bits)
    throw new Error("invalid window size, expected [1.." + bits + "], got W=" + W);
}
function calcWOpts(W, scalarBits) {
  validateW(W, scalarBits);
  const windows = Math.ceil(scalarBits / W) + 1;
  const windowSize = 2 ** (W - 1);
  const maxNumber = 2 ** W;
  const mask = bitMask(W);
  const shiftBy = BigInt(W);
  return { windows, windowSize, mask, maxNumber, shiftBy };
}
function calcOffsets(n, window, wOpts) {
  const { windowSize, mask, maxNumber, shiftBy } = wOpts;
  let wbits = Number(n & mask);
  let nextN = n >> shiftBy;
  if (wbits > windowSize) {
    wbits -= maxNumber;
    nextN += _1n3;
  }
  const offsetStart = window * windowSize;
  const offset = offsetStart + Math.abs(wbits) - 1;
  const isZero = wbits === 0;
  const isNeg = wbits < 0;
  const isNegF = window % 2 !== 0;
  const offsetF = offsetStart;
  return { nextN, offset, isZero, isNeg, isNegF, offsetF };
}
function validateMSMPoints(points, c) {
  if (!Array.isArray(points))
    throw new Error("array expected");
  points.forEach((p, i) => {
    if (!(p instanceof c))
      throw new Error("invalid point at index " + i);
  });
}
function validateMSMScalars(scalars, field) {
  if (!Array.isArray(scalars))
    throw new Error("array of scalars expected");
  scalars.forEach((s, i) => {
    if (!field.isValid(s))
      throw new Error("invalid scalar at index " + i);
  });
}
var pointPrecomputes = /* @__PURE__ */ new WeakMap();
var pointWindowSizes = /* @__PURE__ */ new WeakMap();
function getW(P) {
  return pointWindowSizes.get(P) || 1;
}
function assert0(n) {
  if (n !== _0n3)
    throw new Error("invalid wNAF");
}
var wNAF = class {
  // Parametrized with a given Point class (not individual point)
  constructor(Point, bits) {
    this.BASE = Point.BASE;
    this.ZERO = Point.ZERO;
    this.Fn = Point.Fn;
    this.bits = bits;
  }
  // non-const time multiplication ladder
  _unsafeLadder(elm, n, p = this.ZERO) {
    let d = elm;
    while (n > _0n3) {
      if (n & _1n3)
        p = p.add(d);
      d = d.double();
      n >>= _1n3;
    }
    return p;
  }
  /**
   * Creates a wNAF precomputation window. Used for caching.
   * Default window size is set by `utils.precompute()` and is equal to 8.
   * Number of precomputed points depends on the curve size:
   * 2^(𝑊−1) * (Math.ceil(𝑛 / 𝑊) + 1), where:
   * - 𝑊 is the window size
   * - 𝑛 is the bitlength of the curve order.
   * For a 256-bit curve and window size 8, the number of precomputed points is 128 * 33 = 4224.
   * @param point Point instance
   * @param W window size
   * @returns precomputed point tables flattened to a single array
   */
  precomputeWindow(point, W) {
    const { windows, windowSize } = calcWOpts(W, this.bits);
    const points = [];
    let p = point;
    let base = p;
    for (let window = 0; window < windows; window++) {
      base = p;
      points.push(base);
      for (let i = 1; i < windowSize; i++) {
        base = base.add(p);
        points.push(base);
      }
      p = base.double();
    }
    return points;
  }
  /**
   * Implements ec multiplication using precomputed tables and w-ary non-adjacent form.
   * More compact implementation:
   * https://github.com/paulmillr/noble-secp256k1/blob/47cb1669b6e506ad66b35fe7d76132ae97465da2/index.ts#L502-L541
   * @returns real and fake (for const-time) points
   */
  wNAF(W, precomputes, n) {
    if (!this.Fn.isValid(n))
      throw new Error("invalid scalar");
    let p = this.ZERO;
    let f = this.BASE;
    const wo = calcWOpts(W, this.bits);
    for (let window = 0; window < wo.windows; window++) {
      const { nextN, offset, isZero, isNeg, isNegF, offsetF } = calcOffsets(n, window, wo);
      n = nextN;
      if (isZero) {
        f = f.add(negateCt(isNegF, precomputes[offsetF]));
      } else {
        p = p.add(negateCt(isNeg, precomputes[offset]));
      }
    }
    assert0(n);
    return { p, f };
  }
  /**
   * Implements ec unsafe (non const-time) multiplication using precomputed tables and w-ary non-adjacent form.
   * @param acc accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(W, precomputes, n, acc = this.ZERO) {
    const wo = calcWOpts(W, this.bits);
    for (let window = 0; window < wo.windows; window++) {
      if (n === _0n3)
        break;
      const { nextN, offset, isZero, isNeg } = calcOffsets(n, window, wo);
      n = nextN;
      if (isZero) {
        continue;
      } else {
        const item = precomputes[offset];
        acc = acc.add(isNeg ? item.negate() : item);
      }
    }
    assert0(n);
    return acc;
  }
  getPrecomputes(W, point, transform) {
    let comp = pointPrecomputes.get(point);
    if (!comp) {
      comp = this.precomputeWindow(point, W);
      if (W !== 1) {
        if (typeof transform === "function")
          comp = transform(comp);
        pointPrecomputes.set(point, comp);
      }
    }
    return comp;
  }
  cached(point, scalar, transform) {
    const W = getW(point);
    return this.wNAF(W, this.getPrecomputes(W, point, transform), scalar);
  }
  unsafe(point, scalar, transform, prev) {
    const W = getW(point);
    if (W === 1)
      return this._unsafeLadder(point, scalar, prev);
    return this.wNAFUnsafe(W, this.getPrecomputes(W, point, transform), scalar, prev);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(P, W) {
    validateW(W, this.bits);
    pointWindowSizes.set(P, W);
    pointPrecomputes.delete(P);
  }
  hasCache(elm) {
    return getW(elm) !== 1;
  }
};
function mulEndoUnsafe(Point, point, k1, k2) {
  let acc = point;
  let p1 = Point.ZERO;
  let p2 = Point.ZERO;
  while (k1 > _0n3 || k2 > _0n3) {
    if (k1 & _1n3)
      p1 = p1.add(acc);
    if (k2 & _1n3)
      p2 = p2.add(acc);
    acc = acc.double();
    k1 >>= _1n3;
    k2 >>= _1n3;
  }
  return { p1, p2 };
}
function pippenger(c, fieldN, points, scalars) {
  validateMSMPoints(points, c);
  validateMSMScalars(scalars, fieldN);
  const plength = points.length;
  const slength = scalars.length;
  if (plength !== slength)
    throw new Error("arrays of points and scalars must have equal length");
  const zero = c.ZERO;
  const wbits = bitLen(BigInt(plength));
  let windowSize = 1;
  if (wbits > 12)
    windowSize = wbits - 3;
  else if (wbits > 4)
    windowSize = wbits - 2;
  else if (wbits > 0)
    windowSize = 2;
  const MASK = bitMask(windowSize);
  const buckets = new Array(Number(MASK) + 1).fill(zero);
  const lastBits = Math.floor((fieldN.BITS - 1) / windowSize) * windowSize;
  let sum = zero;
  for (let i = lastBits; i >= 0; i -= windowSize) {
    buckets.fill(zero);
    for (let j = 0; j < slength; j++) {
      const scalar = scalars[j];
      const wbits2 = Number(scalar >> BigInt(i) & MASK);
      buckets[wbits2] = buckets[wbits2].add(points[j]);
    }
    let resI = zero;
    for (let j = buckets.length - 1, sumI = zero; j > 0; j--) {
      sumI = sumI.add(buckets[j]);
      resI = resI.add(sumI);
    }
    sum = sum.add(resI);
    if (i !== 0)
      for (let j = 0; j < windowSize; j++)
        sum = sum.double();
  }
  return sum;
}
function createField(order, field, isLE2) {
  if (field) {
    if (field.ORDER !== order)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    validateField(field);
    return field;
  } else {
    return Field(order, { isLE: isLE2 });
  }
}
function _createCurveFields(type, CURVE, curveOpts = {}, FpFnLE) {
  if (FpFnLE === void 0)
    FpFnLE = type === "edwards";
  if (!CURVE || typeof CURVE !== "object")
    throw new Error(`expected valid ${type} CURVE object`);
  for (const p of ["p", "n", "h"]) {
    const val = CURVE[p];
    if (!(typeof val === "bigint" && val > _0n3))
      throw new Error(`CURVE.${p} must be positive bigint`);
  }
  const Fp = createField(CURVE.p, curveOpts.Fp, FpFnLE);
  const Fn = createField(CURVE.n, curveOpts.Fn, FpFnLE);
  const _b = type === "weierstrass" ? "b" : "d";
  const params = ["Gx", "Gy", "a", _b];
  for (const p of params) {
    if (!Fp.isValid(CURVE[p]))
      throw new Error(`CURVE.${p} must be valid field element of CURVE.Fp`);
  }
  CURVE = Object.freeze(Object.assign({}, CURVE));
  return { CURVE, Fp, Fn };
}

// node_modules/@noble/curves/esm/abstract/weierstrass.js
var divNearest = (num, den) => (num + (num >= 0 ? den : -den) / _2n2) / den;
function _splitEndoScalar(k, basis, n) {
  const [[a1, b1], [a2, b2]] = basis;
  const c1 = divNearest(b2 * k, n);
  const c2 = divNearest(-b1 * k, n);
  let k1 = k - c1 * a1 - c2 * a2;
  let k2 = -c1 * b1 - c2 * b2;
  const k1neg = k1 < _0n4;
  const k2neg = k2 < _0n4;
  if (k1neg)
    k1 = -k1;
  if (k2neg)
    k2 = -k2;
  const MAX_NUM = bitMask(Math.ceil(bitLen(n) / 2)) + _1n4;
  if (k1 < _0n4 || k1 >= MAX_NUM || k2 < _0n4 || k2 >= MAX_NUM) {
    throw new Error("splitScalar (endomorphism): failed, k=" + k);
  }
  return { k1neg, k1, k2neg, k2 };
}
function validateSigFormat(format) {
  if (!["compact", "recovered", "der"].includes(format))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return format;
}
function validateSigOpts(opts, def) {
  const optsn = {};
  for (let optName of Object.keys(def)) {
    optsn[optName] = opts[optName] === void 0 ? def[optName] : opts[optName];
  }
  _abool2(optsn.lowS, "lowS");
  _abool2(optsn.prehash, "prehash");
  if (optsn.format !== void 0)
    validateSigFormat(optsn.format);
  return optsn;
}
var DERErr = class extends Error {
  constructor(m = "") {
    super(m);
  }
};
var DER = {
  // asn.1 DER encoding utils
  Err: DERErr,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (tag, data) => {
      const { Err: E } = DER;
      if (tag < 0 || tag > 256)
        throw new E("tlv.encode: wrong tag");
      if (data.length & 1)
        throw new E("tlv.encode: unpadded data");
      const dataLen = data.length / 2;
      const len = numberToHexUnpadded(dataLen);
      if (len.length / 2 & 128)
        throw new E("tlv.encode: long form length too big");
      const lenLen = dataLen > 127 ? numberToHexUnpadded(len.length / 2 | 128) : "";
      const t = numberToHexUnpadded(tag);
      return t + lenLen + len + data;
    },
    // v - value, l - left bytes (unparsed)
    decode(tag, data) {
      const { Err: E } = DER;
      let pos = 0;
      if (tag < 0 || tag > 256)
        throw new E("tlv.encode: wrong tag");
      if (data.length < 2 || data[pos++] !== tag)
        throw new E("tlv.decode: wrong tlv");
      const first = data[pos++];
      const isLong = !!(first & 128);
      let length = 0;
      if (!isLong)
        length = first;
      else {
        const lenLen = first & 127;
        if (!lenLen)
          throw new E("tlv.decode(long): indefinite length not supported");
        if (lenLen > 4)
          throw new E("tlv.decode(long): byte length is too big");
        const lengthBytes = data.subarray(pos, pos + lenLen);
        if (lengthBytes.length !== lenLen)
          throw new E("tlv.decode: length bytes not complete");
        if (lengthBytes[0] === 0)
          throw new E("tlv.decode(long): zero leftmost byte");
        for (const b of lengthBytes)
          length = length << 8 | b;
        pos += lenLen;
        if (length < 128)
          throw new E("tlv.decode(long): not minimal encoding");
      }
      const v = data.subarray(pos, pos + length);
      if (v.length !== length)
        throw new E("tlv.decode: wrong value length");
      return { v, l: data.subarray(pos + length) };
    }
  },
  // https://crypto.stackexchange.com/a/57734 Leftmost bit of first byte is 'negative' flag,
  // since we always use positive integers here. It must always be empty:
  // - add zero byte if exists
  // - if next byte doesn't have a flag, leading zero is not allowed (minimal encoding)
  _int: {
    encode(num) {
      const { Err: E } = DER;
      if (num < _0n4)
        throw new E("integer: negative integers are not allowed");
      let hex = numberToHexUnpadded(num);
      if (Number.parseInt(hex[0], 16) & 8)
        hex = "00" + hex;
      if (hex.length & 1)
        throw new E("unexpected DER parsing assertion: unpadded hex");
      return hex;
    },
    decode(data) {
      const { Err: E } = DER;
      if (data[0] & 128)
        throw new E("invalid signature integer: negative");
      if (data[0] === 0 && !(data[1] & 128))
        throw new E("invalid signature integer: unnecessary leading zero");
      return bytesToNumberBE(data);
    }
  },
  toSig(hex) {
    const { Err: E, _int: int, _tlv: tlv } = DER;
    const data = ensureBytes("signature", hex);
    const { v: seqBytes, l: seqLeftBytes } = tlv.decode(48, data);
    if (seqLeftBytes.length)
      throw new E("invalid signature: left bytes after parsing");
    const { v: rBytes, l: rLeftBytes } = tlv.decode(2, seqBytes);
    const { v: sBytes, l: sLeftBytes } = tlv.decode(2, rLeftBytes);
    if (sLeftBytes.length)
      throw new E("invalid signature: left bytes after parsing");
    return { r: int.decode(rBytes), s: int.decode(sBytes) };
  },
  hexFromSig(sig) {
    const { _tlv: tlv, _int: int } = DER;
    const rs = tlv.encode(2, int.encode(sig.r));
    const ss = tlv.encode(2, int.encode(sig.s));
    const seq = rs + ss;
    return tlv.encode(48, seq);
  }
};
var _0n4 = BigInt(0);
var _1n4 = BigInt(1);
var _2n2 = BigInt(2);
var _3n2 = BigInt(3);
var _4n2 = BigInt(4);
function _normFnElement(Fn, key) {
  const { BYTES: expected } = Fn;
  let num;
  if (typeof key === "bigint") {
    num = key;
  } else {
    let bytes = ensureBytes("private key", key);
    try {
      num = Fn.fromBytes(bytes);
    } catch (error) {
      throw new Error(`invalid private key: expected ui8a of size ${expected}, got ${typeof key}`);
    }
  }
  if (!Fn.isValidNot0(num))
    throw new Error("invalid private key: out of range [1..N-1]");
  return num;
}
function weierstrassN(params, extraOpts = {}) {
  const validated = _createCurveFields("weierstrass", params, extraOpts);
  const { Fp, Fn } = validated;
  let CURVE = validated.CURVE;
  const { h: cofactor, n: CURVE_ORDER } = CURVE;
  _validateObject(extraOpts, {}, {
    allowInfinityPoint: "boolean",
    clearCofactor: "function",
    isTorsionFree: "function",
    fromBytes: "function",
    toBytes: "function",
    endo: "object",
    wrapPrivateKey: "boolean"
  });
  const { endo } = extraOpts;
  if (endo) {
    if (!Fp.is0(CURVE.a) || typeof endo.beta !== "bigint" || !Array.isArray(endo.basises)) {
      throw new Error('invalid endo: expected "beta": bigint and "basises": array');
    }
  }
  const lengths = getWLengths(Fp, Fn);
  function assertCompressionIsSupported() {
    if (!Fp.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function pointToBytes(_c, point, isCompressed) {
    const { x, y } = point.toAffine();
    const bx = Fp.toBytes(x);
    _abool2(isCompressed, "isCompressed");
    if (isCompressed) {
      assertCompressionIsSupported();
      const hasEvenY = !Fp.isOdd(y);
      return concatBytes(pprefix(hasEvenY), bx);
    } else {
      return concatBytes(Uint8Array.of(4), bx, Fp.toBytes(y));
    }
  }
  function pointFromBytes(bytes) {
    _abytes2(bytes, void 0, "Point");
    const { publicKey: comp, publicKeyUncompressed: uncomp } = lengths;
    const length = bytes.length;
    const head = bytes[0];
    const tail = bytes.subarray(1);
    if (length === comp && (head === 2 || head === 3)) {
      const x = Fp.fromBytes(tail);
      if (!Fp.isValid(x))
        throw new Error("bad point: is not on curve, wrong x");
      const y2 = weierstrassEquation(x);
      let y;
      try {
        y = Fp.sqrt(y2);
      } catch (sqrtError) {
        const err = sqrtError instanceof Error ? ": " + sqrtError.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + err);
      }
      assertCompressionIsSupported();
      const isYOdd = Fp.isOdd(y);
      const isHeadOdd = (head & 1) === 1;
      if (isHeadOdd !== isYOdd)
        y = Fp.neg(y);
      return { x, y };
    } else if (length === uncomp && head === 4) {
      const L = Fp.BYTES;
      const x = Fp.fromBytes(tail.subarray(0, L));
      const y = Fp.fromBytes(tail.subarray(L, L * 2));
      if (!isValidXY(x, y))
        throw new Error("bad point: is not on curve");
      return { x, y };
    } else {
      throw new Error(`bad point: got length ${length}, expected compressed=${comp} or uncompressed=${uncomp}`);
    }
  }
  const encodePoint = extraOpts.toBytes || pointToBytes;
  const decodePoint = extraOpts.fromBytes || pointFromBytes;
  function weierstrassEquation(x) {
    const x2 = Fp.sqr(x);
    const x3 = Fp.mul(x2, x);
    return Fp.add(Fp.add(x3, Fp.mul(x, CURVE.a)), CURVE.b);
  }
  function isValidXY(x, y) {
    const left = Fp.sqr(y);
    const right = weierstrassEquation(x);
    return Fp.eql(left, right);
  }
  if (!isValidXY(CURVE.Gx, CURVE.Gy))
    throw new Error("bad curve params: generator point");
  const _4a3 = Fp.mul(Fp.pow(CURVE.a, _3n2), _4n2);
  const _27b2 = Fp.mul(Fp.sqr(CURVE.b), BigInt(27));
  if (Fp.is0(Fp.add(_4a3, _27b2)))
    throw new Error("bad curve params: a or b");
  function acoord(title, n, banZero = false) {
    if (!Fp.isValid(n) || banZero && Fp.is0(n))
      throw new Error(`bad point coordinate ${title}`);
    return n;
  }
  function aprjpoint(other) {
    if (!(other instanceof Point))
      throw new Error("ProjectivePoint expected");
  }
  function splitEndoScalarN(k) {
    if (!endo || !endo.basises)
      throw new Error("no endo");
    return _splitEndoScalar(k, endo.basises, Fn.ORDER);
  }
  const toAffineMemo = memoized((p, iz) => {
    const { X, Y, Z } = p;
    if (Fp.eql(Z, Fp.ONE))
      return { x: X, y: Y };
    const is0 = p.is0();
    if (iz == null)
      iz = is0 ? Fp.ONE : Fp.inv(Z);
    const x = Fp.mul(X, iz);
    const y = Fp.mul(Y, iz);
    const zz = Fp.mul(Z, iz);
    if (is0)
      return { x: Fp.ZERO, y: Fp.ZERO };
    if (!Fp.eql(zz, Fp.ONE))
      throw new Error("invZ was invalid");
    return { x, y };
  });
  const assertValidMemo = memoized((p) => {
    if (p.is0()) {
      if (extraOpts.allowInfinityPoint && !Fp.is0(p.Y))
        return;
      throw new Error("bad point: ZERO");
    }
    const { x, y } = p.toAffine();
    if (!Fp.isValid(x) || !Fp.isValid(y))
      throw new Error("bad point: x or y not field elements");
    if (!isValidXY(x, y))
      throw new Error("bad point: equation left != right");
    if (!p.isTorsionFree())
      throw new Error("bad point: not in prime-order subgroup");
    return true;
  });
  function finishEndo(endoBeta, k1p, k2p, k1neg, k2neg) {
    k2p = new Point(Fp.mul(k2p.X, endoBeta), k2p.Y, k2p.Z);
    k1p = negateCt(k1neg, k1p);
    k2p = negateCt(k2neg, k2p);
    return k1p.add(k2p);
  }
  class Point {
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    constructor(X, Y, Z) {
      this.X = acoord("x", X);
      this.Y = acoord("y", Y, true);
      this.Z = acoord("z", Z);
      Object.freeze(this);
    }
    static CURVE() {
      return CURVE;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(p) {
      const { x, y } = p || {};
      if (!p || !Fp.isValid(x) || !Fp.isValid(y))
        throw new Error("invalid affine point");
      if (p instanceof Point)
        throw new Error("projective point not allowed");
      if (Fp.is0(x) && Fp.is0(y))
        return Point.ZERO;
      return new Point(x, y, Fp.ONE);
    }
    static fromBytes(bytes) {
      const P = Point.fromAffine(decodePoint(_abytes2(bytes, void 0, "point")));
      P.assertValidity();
      return P;
    }
    static fromHex(hex) {
      return Point.fromBytes(ensureBytes("pointHex", hex));
    }
    get x() {
      return this.toAffine().x;
    }
    get y() {
      return this.toAffine().y;
    }
    /**
     *
     * @param windowSize
     * @param isLazy true will defer table computation until the first multiplication
     * @returns
     */
    precompute(windowSize = 8, isLazy = true) {
      wnaf.createCache(this, windowSize);
      if (!isLazy)
        this.multiply(_3n2);
      return this;
    }
    // TODO: return `this`
    /** A point on curve is valid if it conforms to equation. */
    assertValidity() {
      assertValidMemo(this);
    }
    hasEvenY() {
      const { y } = this.toAffine();
      if (!Fp.isOdd)
        throw new Error("Field doesn't support isOdd");
      return !Fp.isOdd(y);
    }
    /** Compare one point to another. */
    equals(other) {
      aprjpoint(other);
      const { X: X1, Y: Y1, Z: Z1 } = this;
      const { X: X2, Y: Y2, Z: Z2 } = other;
      const U1 = Fp.eql(Fp.mul(X1, Z2), Fp.mul(X2, Z1));
      const U2 = Fp.eql(Fp.mul(Y1, Z2), Fp.mul(Y2, Z1));
      return U1 && U2;
    }
    /** Flips point to one corresponding to (x, -y) in Affine coordinates. */
    negate() {
      return new Point(this.X, Fp.neg(this.Y), this.Z);
    }
    // Renes-Costello-Batina exception-free doubling formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 3
    // Cost: 8M + 3S + 3*a + 2*b3 + 15add.
    double() {
      const { a, b } = CURVE;
      const b3 = Fp.mul(b, _3n2);
      const { X: X1, Y: Y1, Z: Z1 } = this;
      let X3 = Fp.ZERO, Y3 = Fp.ZERO, Z3 = Fp.ZERO;
      let t0 = Fp.mul(X1, X1);
      let t1 = Fp.mul(Y1, Y1);
      let t2 = Fp.mul(Z1, Z1);
      let t3 = Fp.mul(X1, Y1);
      t3 = Fp.add(t3, t3);
      Z3 = Fp.mul(X1, Z1);
      Z3 = Fp.add(Z3, Z3);
      X3 = Fp.mul(a, Z3);
      Y3 = Fp.mul(b3, t2);
      Y3 = Fp.add(X3, Y3);
      X3 = Fp.sub(t1, Y3);
      Y3 = Fp.add(t1, Y3);
      Y3 = Fp.mul(X3, Y3);
      X3 = Fp.mul(t3, X3);
      Z3 = Fp.mul(b3, Z3);
      t2 = Fp.mul(a, t2);
      t3 = Fp.sub(t0, t2);
      t3 = Fp.mul(a, t3);
      t3 = Fp.add(t3, Z3);
      Z3 = Fp.add(t0, t0);
      t0 = Fp.add(Z3, t0);
      t0 = Fp.add(t0, t2);
      t0 = Fp.mul(t0, t3);
      Y3 = Fp.add(Y3, t0);
      t2 = Fp.mul(Y1, Z1);
      t2 = Fp.add(t2, t2);
      t0 = Fp.mul(t2, t3);
      X3 = Fp.sub(X3, t0);
      Z3 = Fp.mul(t2, t1);
      Z3 = Fp.add(Z3, Z3);
      Z3 = Fp.add(Z3, Z3);
      return new Point(X3, Y3, Z3);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(other) {
      aprjpoint(other);
      const { X: X1, Y: Y1, Z: Z1 } = this;
      const { X: X2, Y: Y2, Z: Z2 } = other;
      let X3 = Fp.ZERO, Y3 = Fp.ZERO, Z3 = Fp.ZERO;
      const a = CURVE.a;
      const b3 = Fp.mul(CURVE.b, _3n2);
      let t0 = Fp.mul(X1, X2);
      let t1 = Fp.mul(Y1, Y2);
      let t2 = Fp.mul(Z1, Z2);
      let t3 = Fp.add(X1, Y1);
      let t4 = Fp.add(X2, Y2);
      t3 = Fp.mul(t3, t4);
      t4 = Fp.add(t0, t1);
      t3 = Fp.sub(t3, t4);
      t4 = Fp.add(X1, Z1);
      let t5 = Fp.add(X2, Z2);
      t4 = Fp.mul(t4, t5);
      t5 = Fp.add(t0, t2);
      t4 = Fp.sub(t4, t5);
      t5 = Fp.add(Y1, Z1);
      X3 = Fp.add(Y2, Z2);
      t5 = Fp.mul(t5, X3);
      X3 = Fp.add(t1, t2);
      t5 = Fp.sub(t5, X3);
      Z3 = Fp.mul(a, t4);
      X3 = Fp.mul(b3, t2);
      Z3 = Fp.add(X3, Z3);
      X3 = Fp.sub(t1, Z3);
      Z3 = Fp.add(t1, Z3);
      Y3 = Fp.mul(X3, Z3);
      t1 = Fp.add(t0, t0);
      t1 = Fp.add(t1, t0);
      t2 = Fp.mul(a, t2);
      t4 = Fp.mul(b3, t4);
      t1 = Fp.add(t1, t2);
      t2 = Fp.sub(t0, t2);
      t2 = Fp.mul(a, t2);
      t4 = Fp.add(t4, t2);
      t0 = Fp.mul(t1, t4);
      Y3 = Fp.add(Y3, t0);
      t0 = Fp.mul(t5, t4);
      X3 = Fp.mul(t3, X3);
      X3 = Fp.sub(X3, t0);
      t0 = Fp.mul(t3, t1);
      Z3 = Fp.mul(t5, Z3);
      Z3 = Fp.add(Z3, t0);
      return new Point(X3, Y3, Z3);
    }
    subtract(other) {
      return this.add(other.negate());
    }
    is0() {
      return this.equals(Point.ZERO);
    }
    /**
     * Constant time multiplication.
     * Uses wNAF method. Windowed method may be 10% faster,
     * but takes 2x longer to generate and consumes 2x memory.
     * Uses precomputes when available.
     * Uses endomorphism for Koblitz curves.
     * @param scalar by which the point would be multiplied
     * @returns New point
     */
    multiply(scalar) {
      const { endo: endo2 } = extraOpts;
      if (!Fn.isValidNot0(scalar))
        throw new Error("invalid scalar: out of range");
      let point, fake;
      const mul = (n) => wnaf.cached(this, n, (p) => normalizeZ(Point, p));
      if (endo2) {
        const { k1neg, k1, k2neg, k2 } = splitEndoScalarN(scalar);
        const { p: k1p, f: k1f } = mul(k1);
        const { p: k2p, f: k2f } = mul(k2);
        fake = k1f.add(k2f);
        point = finishEndo(endo2.beta, k1p, k2p, k1neg, k2neg);
      } else {
        const { p, f } = mul(scalar);
        point = p;
        fake = f;
      }
      return normalizeZ(Point, [point, fake])[0];
    }
    /**
     * Non-constant-time multiplication. Uses double-and-add algorithm.
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(sc) {
      const { endo: endo2 } = extraOpts;
      const p = this;
      if (!Fn.isValid(sc))
        throw new Error("invalid scalar: out of range");
      if (sc === _0n4 || p.is0())
        return Point.ZERO;
      if (sc === _1n4)
        return p;
      if (wnaf.hasCache(this))
        return this.multiply(sc);
      if (endo2) {
        const { k1neg, k1, k2neg, k2 } = splitEndoScalarN(sc);
        const { p1, p2 } = mulEndoUnsafe(Point, p, k1, k2);
        return finishEndo(endo2.beta, p1, p2, k1neg, k2neg);
      } else {
        return wnaf.unsafe(p, sc);
      }
    }
    multiplyAndAddUnsafe(Q, a, b) {
      const sum = this.multiplyUnsafe(a).add(Q.multiplyUnsafe(b));
      return sum.is0() ? void 0 : sum;
    }
    /**
     * Converts Projective point to affine (x, y) coordinates.
     * @param invertedZ Z^-1 (inverted zero) - optional, precomputation is useful for invertBatch
     */
    toAffine(invertedZ) {
      return toAffineMemo(this, invertedZ);
    }
    /**
     * Checks whether Point is free of torsion elements (is in prime subgroup).
     * Always torsion-free for cofactor=1 curves.
     */
    isTorsionFree() {
      const { isTorsionFree } = extraOpts;
      if (cofactor === _1n4)
        return true;
      if (isTorsionFree)
        return isTorsionFree(Point, this);
      return wnaf.unsafe(this, CURVE_ORDER).is0();
    }
    clearCofactor() {
      const { clearCofactor } = extraOpts;
      if (cofactor === _1n4)
        return this;
      if (clearCofactor)
        return clearCofactor(Point, this);
      return this.multiplyUnsafe(cofactor);
    }
    isSmallOrder() {
      return this.multiplyUnsafe(cofactor).is0();
    }
    toBytes(isCompressed = true) {
      _abool2(isCompressed, "isCompressed");
      this.assertValidity();
      return encodePoint(Point, this, isCompressed);
    }
    toHex(isCompressed = true) {
      return bytesToHex(this.toBytes(isCompressed));
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
    // TODO: remove
    get px() {
      return this.X;
    }
    get py() {
      return this.X;
    }
    get pz() {
      return this.Z;
    }
    toRawBytes(isCompressed = true) {
      return this.toBytes(isCompressed);
    }
    _setWindowSize(windowSize) {
      this.precompute(windowSize);
    }
    static normalizeZ(points) {
      return normalizeZ(Point, points);
    }
    static msm(points, scalars) {
      return pippenger(Point, Fn, points, scalars);
    }
    static fromPrivateKey(privateKey) {
      return Point.BASE.multiply(_normFnElement(Fn, privateKey));
    }
  }
  Point.BASE = new Point(CURVE.Gx, CURVE.Gy, Fp.ONE);
  Point.ZERO = new Point(Fp.ZERO, Fp.ONE, Fp.ZERO);
  Point.Fp = Fp;
  Point.Fn = Fn;
  const bits = Fn.BITS;
  const wnaf = new wNAF(Point, extraOpts.endo ? Math.ceil(bits / 2) : bits);
  Point.BASE.precompute(8);
  return Point;
}
function pprefix(hasEvenY) {
  return Uint8Array.of(hasEvenY ? 2 : 3);
}
function getWLengths(Fp, Fn) {
  return {
    secretKey: Fn.BYTES,
    publicKey: 1 + Fp.BYTES,
    publicKeyUncompressed: 1 + 2 * Fp.BYTES,
    publicKeyHasPrefix: true,
    signature: 2 * Fn.BYTES
  };
}
function ecdh(Point, ecdhOpts = {}) {
  const { Fn } = Point;
  const randomBytes_ = ecdhOpts.randomBytes || randomBytes;
  const lengths = Object.assign(getWLengths(Point.Fp, Fn), { seed: getMinHashLength(Fn.ORDER) });
  function isValidSecretKey(secretKey) {
    try {
      return !!_normFnElement(Fn, secretKey);
    } catch (error) {
      return false;
    }
  }
  function isValidPublicKey(publicKey, isCompressed) {
    const { publicKey: comp, publicKeyUncompressed } = lengths;
    try {
      const l = publicKey.length;
      if (isCompressed === true && l !== comp)
        return false;
      if (isCompressed === false && l !== publicKeyUncompressed)
        return false;
      return !!Point.fromBytes(publicKey);
    } catch (error) {
      return false;
    }
  }
  function randomSecretKey(seed = randomBytes_(lengths.seed)) {
    return mapHashToField(_abytes2(seed, lengths.seed, "seed"), Fn.ORDER);
  }
  function getPublicKey(secretKey, isCompressed = true) {
    return Point.BASE.multiply(_normFnElement(Fn, secretKey)).toBytes(isCompressed);
  }
  function keygen(seed) {
    const secretKey = randomSecretKey(seed);
    return { secretKey, publicKey: getPublicKey(secretKey) };
  }
  function isProbPub(item) {
    if (typeof item === "bigint")
      return false;
    if (item instanceof Point)
      return true;
    const { secretKey, publicKey, publicKeyUncompressed } = lengths;
    if (Fn.allowedLengths || secretKey === publicKey)
      return void 0;
    const l = ensureBytes("key", item).length;
    return l === publicKey || l === publicKeyUncompressed;
  }
  function getSharedSecret(secretKeyA, publicKeyB, isCompressed = true) {
    if (isProbPub(secretKeyA) === true)
      throw new Error("first arg must be private key");
    if (isProbPub(publicKeyB) === false)
      throw new Error("second arg must be public key");
    const s = _normFnElement(Fn, secretKeyA);
    const b = Point.fromHex(publicKeyB);
    return b.multiply(s).toBytes(isCompressed);
  }
  const utils = {
    isValidSecretKey,
    isValidPublicKey,
    randomSecretKey,
    // TODO: remove
    isValidPrivateKey: isValidSecretKey,
    randomPrivateKey: randomSecretKey,
    normPrivateKeyToScalar: (key) => _normFnElement(Fn, key),
    precompute(windowSize = 8, point = Point.BASE) {
      return point.precompute(windowSize, false);
    }
  };
  return Object.freeze({ getPublicKey, getSharedSecret, keygen, Point, utils, lengths });
}
function ecdsa(Point, hash, ecdsaOpts = {}) {
  ahash(hash);
  _validateObject(ecdsaOpts, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  });
  const randomBytes2 = ecdsaOpts.randomBytes || randomBytes;
  const hmac3 = ecdsaOpts.hmac || ((key, ...msgs) => hmac(hash, key, concatBytes(...msgs)));
  const { Fp, Fn } = Point;
  const { ORDER: CURVE_ORDER, BITS: fnBits } = Fn;
  const { keygen, getPublicKey, getSharedSecret, utils, lengths } = ecdh(Point, ecdsaOpts);
  const defaultSigOpts = {
    prehash: false,
    lowS: typeof ecdsaOpts.lowS === "boolean" ? ecdsaOpts.lowS : false,
    format: void 0,
    //'compact' as ECDSASigFormat,
    extraEntropy: false
  };
  const defaultSigOpts_format = "compact";
  function isBiggerThanHalfOrder(number) {
    const HALF = CURVE_ORDER >> _1n4;
    return number > HALF;
  }
  function validateRS(title, num) {
    if (!Fn.isValidNot0(num))
      throw new Error(`invalid signature ${title}: out of range 1..Point.Fn.ORDER`);
    return num;
  }
  function validateSigLength(bytes, format) {
    validateSigFormat(format);
    const size = lengths.signature;
    const sizer = format === "compact" ? size : format === "recovered" ? size + 1 : void 0;
    return _abytes2(bytes, sizer, `${format} signature`);
  }
  class Signature {
    constructor(r, s, recovery) {
      this.r = validateRS("r", r);
      this.s = validateRS("s", s);
      if (recovery != null)
        this.recovery = recovery;
      Object.freeze(this);
    }
    static fromBytes(bytes, format = defaultSigOpts_format) {
      validateSigLength(bytes, format);
      let recid;
      if (format === "der") {
        const { r: r2, s: s2 } = DER.toSig(_abytes2(bytes));
        return new Signature(r2, s2);
      }
      if (format === "recovered") {
        recid = bytes[0];
        format = "compact";
        bytes = bytes.subarray(1);
      }
      const L = Fn.BYTES;
      const r = bytes.subarray(0, L);
      const s = bytes.subarray(L, L * 2);
      return new Signature(Fn.fromBytes(r), Fn.fromBytes(s), recid);
    }
    static fromHex(hex, format) {
      return this.fromBytes(hexToBytes(hex), format);
    }
    addRecoveryBit(recovery) {
      return new Signature(this.r, this.s, recovery);
    }
    recoverPublicKey(messageHash) {
      const FIELD_ORDER = Fp.ORDER;
      const { r, s, recovery: rec } = this;
      if (rec == null || ![0, 1, 2, 3].includes(rec))
        throw new Error("recovery id invalid");
      const hasCofactor = CURVE_ORDER * _2n2 < FIELD_ORDER;
      if (hasCofactor && rec > 1)
        throw new Error("recovery id is ambiguous for h>1 curve");
      const radj = rec === 2 || rec === 3 ? r + CURVE_ORDER : r;
      if (!Fp.isValid(radj))
        throw new Error("recovery id 2 or 3 invalid");
      const x = Fp.toBytes(radj);
      const R = Point.fromBytes(concatBytes(pprefix((rec & 1) === 0), x));
      const ir = Fn.inv(radj);
      const h = bits2int_modN(ensureBytes("msgHash", messageHash));
      const u1 = Fn.create(-h * ir);
      const u2 = Fn.create(s * ir);
      const Q = Point.BASE.multiplyUnsafe(u1).add(R.multiplyUnsafe(u2));
      if (Q.is0())
        throw new Error("point at infinify");
      Q.assertValidity();
      return Q;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return isBiggerThanHalfOrder(this.s);
    }
    toBytes(format = defaultSigOpts_format) {
      validateSigFormat(format);
      if (format === "der")
        return hexToBytes(DER.hexFromSig(this));
      const r = Fn.toBytes(this.r);
      const s = Fn.toBytes(this.s);
      if (format === "recovered") {
        if (this.recovery == null)
          throw new Error("recovery bit must be present");
        return concatBytes(Uint8Array.of(this.recovery), r, s);
      }
      return concatBytes(r, s);
    }
    toHex(format) {
      return bytesToHex(this.toBytes(format));
    }
    // TODO: remove
    assertValidity() {
    }
    static fromCompact(hex) {
      return Signature.fromBytes(ensureBytes("sig", hex), "compact");
    }
    static fromDER(hex) {
      return Signature.fromBytes(ensureBytes("sig", hex), "der");
    }
    normalizeS() {
      return this.hasHighS() ? new Signature(this.r, Fn.neg(this.s), this.recovery) : this;
    }
    toDERRawBytes() {
      return this.toBytes("der");
    }
    toDERHex() {
      return bytesToHex(this.toBytes("der"));
    }
    toCompactRawBytes() {
      return this.toBytes("compact");
    }
    toCompactHex() {
      return bytesToHex(this.toBytes("compact"));
    }
  }
  const bits2int = ecdsaOpts.bits2int || function bits2int_def(bytes) {
    if (bytes.length > 8192)
      throw new Error("input is too large");
    const num = bytesToNumberBE(bytes);
    const delta = bytes.length * 8 - fnBits;
    return delta > 0 ? num >> BigInt(delta) : num;
  };
  const bits2int_modN = ecdsaOpts.bits2int_modN || function bits2int_modN_def(bytes) {
    return Fn.create(bits2int(bytes));
  };
  const ORDER_MASK = bitMask(fnBits);
  function int2octets(num) {
    aInRange("num < 2^" + fnBits, num, _0n4, ORDER_MASK);
    return Fn.toBytes(num);
  }
  function validateMsgAndHash(message, prehash) {
    _abytes2(message, void 0, "message");
    return prehash ? _abytes2(hash(message), void 0, "prehashed message") : message;
  }
  function prepSig(message, privateKey, opts) {
    if (["recovered", "canonical"].some((k) => k in opts))
      throw new Error("sign() legacy options not supported");
    const { lowS, prehash, extraEntropy } = validateSigOpts(opts, defaultSigOpts);
    message = validateMsgAndHash(message, prehash);
    const h1int = bits2int_modN(message);
    const d = _normFnElement(Fn, privateKey);
    const seedArgs = [int2octets(d), int2octets(h1int)];
    if (extraEntropy != null && extraEntropy !== false) {
      const e = extraEntropy === true ? randomBytes2(lengths.secretKey) : extraEntropy;
      seedArgs.push(ensureBytes("extraEntropy", e));
    }
    const seed = concatBytes(...seedArgs);
    const m = h1int;
    function k2sig(kBytes) {
      const k = bits2int(kBytes);
      if (!Fn.isValidNot0(k))
        return;
      const ik = Fn.inv(k);
      const q = Point.BASE.multiply(k).toAffine();
      const r = Fn.create(q.x);
      if (r === _0n4)
        return;
      const s = Fn.create(ik * Fn.create(m + r * d));
      if (s === _0n4)
        return;
      let recovery = (q.x === r ? 0 : 2) | Number(q.y & _1n4);
      let normS = s;
      if (lowS && isBiggerThanHalfOrder(s)) {
        normS = Fn.neg(s);
        recovery ^= 1;
      }
      return new Signature(r, normS, recovery);
    }
    return { seed, k2sig };
  }
  function sign(message, secretKey, opts = {}) {
    message = ensureBytes("message", message);
    const { seed, k2sig } = prepSig(message, secretKey, opts);
    const drbg = createHmacDrbg(hash.outputLen, Fn.BYTES, hmac3);
    const sig = drbg(seed, k2sig);
    return sig;
  }
  function tryParsingSig(sg) {
    let sig = void 0;
    const isHex = typeof sg === "string" || isBytes(sg);
    const isObj = !isHex && sg !== null && typeof sg === "object" && typeof sg.r === "bigint" && typeof sg.s === "bigint";
    if (!isHex && !isObj)
      throw new Error("invalid signature, expected Uint8Array, hex string or Signature instance");
    if (isObj) {
      sig = new Signature(sg.r, sg.s);
    } else if (isHex) {
      try {
        sig = Signature.fromBytes(ensureBytes("sig", sg), "der");
      } catch (derError) {
        if (!(derError instanceof DER.Err))
          throw derError;
      }
      if (!sig) {
        try {
          sig = Signature.fromBytes(ensureBytes("sig", sg), "compact");
        } catch (error) {
          return false;
        }
      }
    }
    if (!sig)
      return false;
    return sig;
  }
  function verify(signature, message, publicKey, opts = {}) {
    const { lowS, prehash, format } = validateSigOpts(opts, defaultSigOpts);
    publicKey = ensureBytes("publicKey", publicKey);
    message = validateMsgAndHash(ensureBytes("message", message), prehash);
    if ("strict" in opts)
      throw new Error("options.strict was renamed to lowS");
    const sig = format === void 0 ? tryParsingSig(signature) : Signature.fromBytes(ensureBytes("sig", signature), format);
    if (sig === false)
      return false;
    try {
      const P = Point.fromBytes(publicKey);
      if (lowS && sig.hasHighS())
        return false;
      const { r, s } = sig;
      const h = bits2int_modN(message);
      const is = Fn.inv(s);
      const u1 = Fn.create(h * is);
      const u2 = Fn.create(r * is);
      const R = Point.BASE.multiplyUnsafe(u1).add(P.multiplyUnsafe(u2));
      if (R.is0())
        return false;
      const v = Fn.create(R.x);
      return v === r;
    } catch (e) {
      return false;
    }
  }
  function recoverPublicKey(signature, message, opts = {}) {
    const { prehash } = validateSigOpts(opts, defaultSigOpts);
    message = validateMsgAndHash(message, prehash);
    return Signature.fromBytes(signature, "recovered").recoverPublicKey(message).toBytes();
  }
  return Object.freeze({
    keygen,
    getPublicKey,
    getSharedSecret,
    utils,
    lengths,
    Point,
    sign,
    verify,
    recoverPublicKey,
    Signature,
    hash
  });
}
function _weierstrass_legacy_opts_to_new(c) {
  const CURVE = {
    a: c.a,
    b: c.b,
    p: c.Fp.ORDER,
    n: c.n,
    h: c.h,
    Gx: c.Gx,
    Gy: c.Gy
  };
  const Fp = c.Fp;
  let allowedLengths = c.allowedPrivateKeyLengths ? Array.from(new Set(c.allowedPrivateKeyLengths.map((l) => Math.ceil(l / 2)))) : void 0;
  const Fn = Field(CURVE.n, {
    BITS: c.nBitLength,
    allowedLengths,
    modFromBytes: c.wrapPrivateKey
  });
  const curveOpts = {
    Fp,
    Fn,
    allowInfinityPoint: c.allowInfinityPoint,
    endo: c.endo,
    isTorsionFree: c.isTorsionFree,
    clearCofactor: c.clearCofactor,
    fromBytes: c.fromBytes,
    toBytes: c.toBytes
  };
  return { CURVE, curveOpts };
}
function _ecdsa_legacy_opts_to_new(c) {
  const { CURVE, curveOpts } = _weierstrass_legacy_opts_to_new(c);
  const ecdsaOpts = {
    hmac: c.hmac,
    randomBytes: c.randomBytes,
    lowS: c.lowS,
    bits2int: c.bits2int,
    bits2int_modN: c.bits2int_modN
  };
  return { CURVE, curveOpts, hash: c.hash, ecdsaOpts };
}
function _ecdsa_new_output_to_legacy(c, _ecdsa) {
  const Point = _ecdsa.Point;
  return Object.assign({}, _ecdsa, {
    ProjectivePoint: Point,
    CURVE: Object.assign({}, c, nLength(Point.Fn.ORDER, Point.Fn.BITS))
  });
}
function weierstrass(c) {
  const { CURVE, curveOpts, hash, ecdsaOpts } = _ecdsa_legacy_opts_to_new(c);
  const Point = weierstrassN(CURVE, curveOpts);
  const signs = ecdsa(Point, hash, ecdsaOpts);
  return _ecdsa_new_output_to_legacy(c, signs);
}

// node_modules/@noble/curves/esm/_shortw_utils.js
function createCurve(curveDef, defHash) {
  const create = (hash) => weierstrass({ ...curveDef, hash });
  return { ...create(defHash), create };
}

// node_modules/@noble/curves/esm/secp256k1.js
var secp256k1_CURVE = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
};
var secp256k1_ENDO = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
};
var _2n3 = /* @__PURE__ */ BigInt(2);
function sqrtMod(y) {
  const P = secp256k1_CURVE.p;
  const _3n3 = BigInt(3), _6n = BigInt(6), _11n = BigInt(11), _22n = BigInt(22);
  const _23n = BigInt(23), _44n = BigInt(44), _88n = BigInt(88);
  const b2 = y * y * y % P;
  const b3 = b2 * b2 * y % P;
  const b6 = pow2(b3, _3n3, P) * b3 % P;
  const b9 = pow2(b6, _3n3, P) * b3 % P;
  const b11 = pow2(b9, _2n3, P) * b2 % P;
  const b22 = pow2(b11, _11n, P) * b11 % P;
  const b44 = pow2(b22, _22n, P) * b22 % P;
  const b88 = pow2(b44, _44n, P) * b44 % P;
  const b176 = pow2(b88, _88n, P) * b88 % P;
  const b220 = pow2(b176, _44n, P) * b44 % P;
  const b223 = pow2(b220, _3n3, P) * b3 % P;
  const t1 = pow2(b223, _23n, P) * b22 % P;
  const t2 = pow2(t1, _6n, P) * b2 % P;
  const root = pow2(t2, _2n3, P);
  if (!Fpk1.eql(Fpk1.sqr(root), y))
    throw new Error("Cannot find square root");
  return root;
}
var Fpk1 = Field(secp256k1_CURVE.p, { sqrt: sqrtMod });
var secp256k1 = createCurve({ ...secp256k1_CURVE, Fp: Fpk1, lowS: true, endo: secp256k1_ENDO }, sha256);

// node_modules/@noble/hashes/esm/sha3.js
var _0n5 = BigInt(0);
var _1n5 = BigInt(1);
var _2n4 = BigInt(2);
var _7n2 = BigInt(7);
var _256n = BigInt(256);
var _0x71n = BigInt(113);
var SHA3_PI = [];
var SHA3_ROTL = [];
var _SHA3_IOTA = [];
for (let round = 0, R = _1n5, x = 1, y = 0; round < 24; round++) {
  [x, y] = [y, (2 * x + 3 * y) % 5];
  SHA3_PI.push(2 * (5 * y + x));
  SHA3_ROTL.push((round + 1) * (round + 2) / 2 % 64);
  let t = _0n5;
  for (let j = 0; j < 7; j++) {
    R = (R << _1n5 ^ (R >> _7n2) * _0x71n) % _256n;
    if (R & _2n4)
      t ^= _1n5 << (_1n5 << /* @__PURE__ */ BigInt(j)) - _1n5;
  }
  _SHA3_IOTA.push(t);
}
var IOTAS = split(_SHA3_IOTA, true);
var SHA3_IOTA_H = IOTAS[0];
var SHA3_IOTA_L = IOTAS[1];
var rotlH = (h, l, s) => s > 32 ? rotlBH(h, l, s) : rotlSH(h, l, s);
var rotlL = (h, l, s) => s > 32 ? rotlBL(h, l, s) : rotlSL(h, l, s);
function keccakP(s, rounds = 24) {
  const B = new Uint32Array(5 * 2);
  for (let round = 24 - rounds; round < 24; round++) {
    for (let x = 0; x < 10; x++)
      B[x] = s[x] ^ s[x + 10] ^ s[x + 20] ^ s[x + 30] ^ s[x + 40];
    for (let x = 0; x < 10; x += 2) {
      const idx1 = (x + 8) % 10;
      const idx0 = (x + 2) % 10;
      const B0 = B[idx0];
      const B1 = B[idx0 + 1];
      const Th = rotlH(B0, B1, 1) ^ B[idx1];
      const Tl = rotlL(B0, B1, 1) ^ B[idx1 + 1];
      for (let y = 0; y < 50; y += 10) {
        s[x + y] ^= Th;
        s[x + y + 1] ^= Tl;
      }
    }
    let curH = s[2];
    let curL = s[3];
    for (let t = 0; t < 24; t++) {
      const shift = SHA3_ROTL[t];
      const Th = rotlH(curH, curL, shift);
      const Tl = rotlL(curH, curL, shift);
      const PI = SHA3_PI[t];
      curH = s[PI];
      curL = s[PI + 1];
      s[PI] = Th;
      s[PI + 1] = Tl;
    }
    for (let y = 0; y < 50; y += 10) {
      for (let x = 0; x < 10; x++)
        B[x] = s[y + x];
      for (let x = 0; x < 10; x++)
        s[y + x] ^= ~B[(x + 2) % 10] & B[(x + 4) % 10];
    }
    s[0] ^= SHA3_IOTA_H[round];
    s[1] ^= SHA3_IOTA_L[round];
  }
  clean(B);
}
var Keccak = class _Keccak extends Hash {
  // NOTE: we accept arguments in bytes instead of bits here.
  constructor(blockLen, suffix, outputLen, enableXOF = false, rounds = 24) {
    super();
    this.pos = 0;
    this.posOut = 0;
    this.finished = false;
    this.destroyed = false;
    this.enableXOF = false;
    this.blockLen = blockLen;
    this.suffix = suffix;
    this.outputLen = outputLen;
    this.enableXOF = enableXOF;
    this.rounds = rounds;
    anumber(outputLen);
    if (!(0 < blockLen && blockLen < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200);
    this.state32 = u32(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    swap32IfBE(this.state32);
    keccakP(this.state32, this.rounds);
    swap32IfBE(this.state32);
    this.posOut = 0;
    this.pos = 0;
  }
  update(data) {
    aexists(this);
    data = toBytes(data);
    abytes(data);
    const { blockLen, state } = this;
    const len = data.length;
    for (let pos = 0; pos < len; ) {
      const take = Math.min(blockLen - this.pos, len - pos);
      for (let i = 0; i < take; i++)
        state[this.pos++] ^= data[pos++];
      if (this.pos === blockLen)
        this.keccak();
    }
    return this;
  }
  finish() {
    if (this.finished)
      return;
    this.finished = true;
    const { state, suffix, pos, blockLen } = this;
    state[pos] ^= suffix;
    if ((suffix & 128) !== 0 && pos === blockLen - 1)
      this.keccak();
    state[blockLen - 1] ^= 128;
    this.keccak();
  }
  writeInto(out) {
    aexists(this, false);
    abytes(out);
    this.finish();
    const bufferOut = this.state;
    const { blockLen } = this;
    for (let pos = 0, len = out.length; pos < len; ) {
      if (this.posOut >= blockLen)
        this.keccak();
      const take = Math.min(blockLen - this.posOut, len - pos);
      out.set(bufferOut.subarray(this.posOut, this.posOut + take), pos);
      this.posOut += take;
      pos += take;
    }
    return out;
  }
  xofInto(out) {
    if (!this.enableXOF)
      throw new Error("XOF is not possible for this instance");
    return this.writeInto(out);
  }
  xof(bytes) {
    anumber(bytes);
    return this.xofInto(new Uint8Array(bytes));
  }
  digestInto(out) {
    aoutput(out, this);
    if (this.finished)
      throw new Error("digest() was already called");
    this.writeInto(out);
    this.destroy();
    return out;
  }
  digest() {
    return this.digestInto(new Uint8Array(this.outputLen));
  }
  destroy() {
    this.destroyed = true;
    clean(this.state);
  }
  _cloneInto(to) {
    const { blockLen, suffix, outputLen, rounds, enableXOF } = this;
    to || (to = new _Keccak(blockLen, suffix, outputLen, enableXOF, rounds));
    to.state32.set(this.state32);
    to.pos = this.pos;
    to.posOut = this.posOut;
    to.finished = this.finished;
    to.rounds = rounds;
    to.suffix = suffix;
    to.outputLen = outputLen;
    to.enableXOF = enableXOF;
    to.destroyed = this.destroyed;
    return to;
  }
};
var gen = (suffix, blockLen, outputLen) => createHasher(() => new Keccak(blockLen, suffix, outputLen));
var keccak_256 = /* @__PURE__ */ (() => gen(1, 136, 256 / 8))();

// sbt.js
var SBT_NEED = Object.freeze({ bronze: 1, silver: 3, gold: 5, platinum: 10, diamond: 20, rainbow: 30 });
var SBT_ORDER = Object.freeze(["bronze", "silver", "gold", "platinum", "diamond", "rainbow"]);
var ADDR = /^0x[0-9a-fA-F]{40}$/i;
function sbtNormAddress(v) {
  const s = String(v ?? "").replace(/\s+/g, "");
  return ADDR.test(s) ? "0x" + s.slice(2).toLowerCase() : "";
}
function sbtPickTiers(raw) {
  const src = Array.isArray(raw) ? raw : raw == null || raw === "" ? [] : [raw];
  const want = /* @__PURE__ */ new Set();
  for (const t of src) {
    const k = String(t || "").trim().toLowerCase();
    if (Object.prototype.hasOwnProperty.call(SBT_NEED, k)) want.add(k);
  }
  return SBT_ORDER.filter((k) => want.has(k));
}
function sbtDocId(tier, address) {
  const a = sbtNormAddress(address);
  if (!SBT_NEED[tier] || !a) return "";
  return tier + "_" + a;
}
var SBT_TIER_JA = Object.freeze({ bronze: "\u30D6\u30ED\u30F3\u30BA", silver: "\u30B7\u30EB\u30D0\u30FC", gold: "\u30B4\u30FC\u30EB\u30C9", platinum: "\u30D7\u30E9\u30C1\u30CA", diamond: "\u30C0\u30A4\u30E4\u30E2\u30F3\u30C9", rainbow: "\u30EC\u30A4\u30F3\u30DC\u30FC" });
var SBT_MAIL_FROM = "JPYC\u30C4\u30AB\u30A8\u30EBMAP <onboarding@resend.dev>";
function sbtShortAddress(address) {
  const a = sbtNormAddress(address);
  if (!a) return "";
  return a.slice(0, 6) + "\u2026" + a.slice(-4);
}
function sbtMailFrom(from) {
  const v = typeof from === "string" ? from.trim() : "";
  return v || SBT_MAIL_FROM;
}
function sbtJstStamp(at = Date.now()) {
  const ms = typeof at === "number" ? at : Date.parse(at);
  if (!Number.isFinite(ms)) return "";
  const d = new Date(ms + 9 * 36e5);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}`;
}
var mailLine = (v, n) => [...String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim()].slice(0, n).join("");
function sbtClaimMail({ tiers, stamps, nick, xh, address, at } = {}) {
  const labels = sbtPickTiers(tiers).map((t) => SBT_TIER_JA[t]);
  const names = labels.join("\u30FB");
  const subject = names ? `\u3010JPYC\u30C4\u30AB\u30A8\u30EBMAP\u3011\u8A18\u5FF5SBT\u306E\u7533\u8ACB\u304C\u5C4A\u304D\u307E\u3057\u305F\uFF08${names}\uFF09` : "\u3010JPYC\u30C4\u30AB\u30A8\u30EBMAP\u3011\u8A18\u5FF5SBT\u306E\u7533\u8ACB\u304C\u5C4A\u304D\u307E\u3057\u305F";
  const lines = [
    "JPYC\u30C4\u30AB\u30A8\u30EBMAP \u306B\u3001\u8A18\u5FF5SBT\u306E\u7533\u8ACB\u304C\u5C4A\u304D\u307E\u3057\u305F\u3002",
    "",
    `\u7533\u8ACB\u3055\u308C\u305F\u968E\u7D1A\uFF1A${labels.join("\u3001")}`,
    `\u30C4\u30AB\u30A8\u30BF\u6570\uFF1A${stamps | 0}`
  ];
  const name = mailLine(nick, 40);
  const handle = mailLine(String(xh ?? "").replace(/^@+/, ""), 15);
  if (name) lines.push(`\u30CB\u30C3\u30AF\u30CD\u30FC\u30E0\uFF1A${name}`);
  if (handle) lines.push(`X\uFF1A@${handle}`);
  const short = sbtShortAddress(address);
  if (short) lines.push(`\u30A6\u30A9\u30EC\u30C3\u30C8\uFF1A${short}`);
  lines.push("\u30A6\u30A9\u30EC\u30C3\u30C8\u306E\u5168\u30A2\u30C9\u30EC\u30B9\u306F\u3001\u7BA1\u7406\u753B\u9762\u306B\u3042\u308A\u307E\u3059\u3002");
  lines.push("");
  lines.push(`\u7533\u8ACB\u65E5\u6642\uFF1A${sbtJstStamp(at)}\uFF08\u65E5\u672C\u6642\u9593\uFF09`);
  lines.push("");
  lines.push("https://jpyc-map.pages.dev/");
  lines.push("\u300C\u7BA1\u7406\u300D\u30BF\u30D6\u3092\u958B\u304D\u3001Thirdweb\u7528\u306ECSV\u3092\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
  return { subject, text: lines.join("\n") };
}
function sbtTestMail() {
  return {
    subject: "\u3010JPYC\u30C4\u30AB\u30A8\u30EBMAP\u3011\u8A18\u5FF5SBT\u306E\u30E1\u30FC\u30EB\u901A\u77E5\u30C6\u30B9\u30C8",
    text: "JPYC\u30C4\u30AB\u30A8\u30EBMAP \u306E\u8A18\u5FF5SBT\u306E\u30E1\u30FC\u30EB\u901A\u77E5\u304C\u3064\u306A\u304C\u308A\u307E\u3057\u305F\u3002\n\u65B0\u3057\u3044\u7533\u8ACB\u304C\u5C4A\u304F\u3068\u3001\u3053\u306E\u5B9B\u5148\u306B\u304A\u77E5\u3089\u305B\u3057\u307E\u3059\u3002"
  };
}

// x-login.js
var SITES = {
  "https://giuliav6-ai.github.io": "https://giuliav6-ai.github.io/jpyc-map/",
  "https://jpyc-map.pages.dev": "https://jpyc-map.pages.dev/"
};
var DEFAULT_ORIGIN = "https://jpyc-map.pages.dev";
var siteOf = (origin) => Object.prototype.hasOwnProperty.call(SITES, origin) ? origin : null;
var x_login_default = {
  // 毎日 3:00（日本時間）に自動バックアップ
  // 5分ごと：運営へのお知らせを Discord に送る（DISCORD_WEBHOOK を入れたときだけ）
  async scheduled(event, env, ctx) {
    if (event.cron === "*/5 * * * *") {
      ctx.waitUntil(discordPoll(env).catch((e) => console.log("discord", e && e.message)));
      return;
    }
    ctx.waitUntil(backup(env).catch((e) => console.log("backup", e && e.message)));
    ctx.waitUntil(pushCleanup(env).catch((e) => console.log("push cleanup", e && e.message)));
  },
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    try {
      if (url.pathname === "/backup/run") return json(await backupOnce(env));
      if (url.pathname === "/backup/last") return cors(json(JSON.parse(await env.STATE.get("backup:last") || "{}")), siteOf(req.headers.get("Origin") || ""));
      if (url.pathname === "/hit" && req.method === "POST") return cors(json(await visitHit(env)), siteOf(req.headers.get("Origin") || ""));
      if (url.pathname === "/count") return cors(await visitCount(env, url), siteOf(req.headers.get("Origin") || ""));
      if (url.pathname === "/status") return cors(json({ x: await xPaused(env) ? "paused" : "ok" }), siteOf(req.headers.get("Origin") || ""));
      if (url.pathname === "/discord/test") return json(await discordTest(env));
      if (url.pathname === "/mail/status") return json({ configured: mailConfigured(env) });
      if (url.pathname === "/mail/test") {
        if (req.method !== "GET") return json({ ok: false, error: "method" }, 405);
        return json(await mailTest(env));
      }
      if (url.pathname === "/discord/status") return json({ webhook: !!env.DISCORD_WEBHOOK, lastRun: +(await env.STATE.get("dc:lastrun") || 0) || null, seen: Object.fromEntries(await Promise.all(DC_COLS.map(async ([c]) => [c, +(await env.STATE.get("dc:seen:" + c) || 0) || null]))) });
      if (url.pathname === "/news") return cors(await news(env), siteOf(req.headers.get("Origin") || ""));
      if (url.pathname === "/tip") {
        const origin = siteOf(req.headers.get("Origin") || "");
        if (req.method === "OPTIONS") return cors(new Response(null, { status: 204 }), origin);
        if (req.method !== "POST" || !origin) return json({ error: "origin" }, 403);
        return cors(await tip(req, env), origin);
      }
      if (url.pathname === "/sbt") {
        const origin = siteOf(req.headers.get("Origin") || "");
        if (req.method === "OPTIONS") return cors(new Response(null, { status: 204 }), origin);
        if (req.method !== "POST" || !origin) return json({ error: "origin" }, 403);
        return cors(await sbtClaim(req, env, ctx), origin);
      }
      if (url.pathname === "/login") return await login(url, env);
      if (url.pathname === "/callback") return await callback(req, url, env);
      if (url.pathname.startsWith("/wallet/")) {
        const origin = siteOf(req.headers.get("Origin") || "");
        if (req.method === "OPTIONS") return cors(new Response(null, { status: 204 }), origin);
        if (url.pathname === "/wallet/nonce") return cors(await walletNonce(env), origin);
        if (url.pathname === "/wallet/verify" && req.method === "POST") {
          if (!origin) return json({ error: "origin" }, 403);
          return cors(await walletVerify(req, env, origin), origin);
        }
        return cors(json({ error: "not_found" }, 404), origin);
      }
      return new Response("JPYC TsukaeruMAP login relay", { headers: { "content-type": "text/plain; charset=utf-8" } });
    } catch (e) {
      console.log("error", e && e.stack || e);
      return back("error=server");
    }
  }
};
var enc = new TextEncoder();
var b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
var b64urlStr = (s) => b64url(enc.encode(s));
var back = (hash, origin = DEFAULT_ORIGIN) => new Response(null, {
  status: 302,
  headers: {
    Location: SITES[origin] + "#" + hash,
    "Set-Cookie": "xl=; Path=/callback; HttpOnly; Secure; SameSite=Lax; Max-Age=0",
    "Cache-Control": "no-store"
  }
});
var NEWS_RSS = "https://prtimes.jp/companyrdf.php?company_id=54018";
var NEWS_PICKS = [
  { t: "\u677E\u5C4B\u9280\u5EA7\u3067\u30B9\u30C6\u30FC\u30D6\u30EB\u30B3\u30A4\u30F3\u6C7A\u6E08\u306E\u5B9F\u8A3C\u958B\u59CB\u3001USDC\u3068JPYC\u5BFE\u5FDC\u3002JCB\u30FB\u30C7\u30B8\u30AC\u30EC\u30FBCPS\u3068\u5B9F\u65BD", u: "https://www.neweconomy.jp/posts/634540", d: Date.parse("2026-12-14T12:00:00+09:00"), s: "\u3042\u305F\u3089\u3057\u3044\u7D4C\u6E08" }
];
var unxml = (t) => String(t || "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&amp;/g, "&").replace(/<[^>]*>/g, "").trim();
function parseNews(xml) {
  const out = [];
  for (const m of String(xml).matchAll(/<item[\s>][\s\S]*?<\/item>/g)) {
    const it = m[0];
    const t = unxml((it.match(/<title>([\s\S]*?)<\/title>/) || [])[1]).slice(0, 140);
    const u = unxml((it.match(/<link>([\s\S]*?)<\/link>/) || [])[1]);
    const d = Date.parse(unxml((it.match(/<dc:date>([\s\S]*?)<\/dc:date>|<pubDate>([\s\S]*?)<\/pubDate>/) || []).slice(1).find(Boolean)));
    if (t && /^https:\/\/prtimes\.jp\//.test(u) && d) out.push({ t, u, d, s: "PR TIMES" });
    if (out.length >= 12) break;
  }
  return out;
}
async function news(env) {
  const hdr = { "content-type": "application/json", "Cache-Control": "public, max-age=600" };
  try {
    const c = env.STATE && await env.STATE.get("news2");
    if (c) return new Response(c, { headers: hdr });
  } catch {
  }
  let items = [];
  try {
    const r = await fetch(NEWS_RSS, { headers: { "User-Agent": "JPYC-TsukaeruMAP/1.0 (+https://jpyc-map.pages.dev/)" } });
    if (r.ok) items = parseNews(await r.text());
  } catch (e) {
    console.log("news", e && e.message);
  }
  const rssOk = items.length > 0;
  items = [...NEWS_PICKS, ...items].sort((a, b) => b.d - a.d).slice(0, 15);
  const body = JSON.stringify({ items, at: Date.now() });
  if (rssOk) {
    try {
      if (env.STATE) await env.STATE.put("news2", body, { expirationTtl: 1800 });
    } catch {
    }
  }
  return new Response(body, { headers: hdr });
}
var PAUSE_TTL = 3 * 3600;
async function xPaused(env) {
  try {
    return !!(env.STATE && await env.STATE.get("x_paused"));
  } catch {
    return false;
  }
}
async function pauseX(env, why) {
  try {
    if (env.STATE) await env.STATE.put("x_paused", why, { expirationTtl: PAUSE_TTL });
  } catch {
  }
}
var outOfCredit = (status, body) => status === 402 || /credit|UsageCapExceeded|spend|billing|payment/i.test(body || "");
var json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", "Cache-Control": "no-store" } });
function cors(res, origin) {
  if (origin) res.headers.set("Access-Control-Allow-Origin", origin);
  res.headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.headers.set("Access-Control-Allow-Headers", "content-type");
  res.headers.set("Vary", "Origin");
  return res;
}
async function hmac2(env, text) {
  const k = await crypto.subtle.importKey("raw", enc.encode(env.NONCE_KEY), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", k, enc.encode(text)));
}
async function walletNonce(env) {
  const nonce = b64url(crypto.getRandomValues(new Uint8Array(12))).replace(/[-_]/g, "x");
  const issuedAt = (/* @__PURE__ */ new Date()).toISOString();
  const exp = Date.now() + 5 * 60 * 1e3;
  return json({ nonce, issuedAt, exp, mac: await hmac2(env, nonce + "|" + issuedAt + "|" + exp) });
}
function walletMessage(address, nonce, issuedAt, origin = DEFAULT_ORIGIN) {
  const DOMAIN = new URL(origin).host, SITE = SITES[origin];
  return `${DOMAIN} wants you to sign in with your Ethereum account:
${address}

JPYC\u30C4\u30AB\u30A8\u30EBMAP \u306B\u30ED\u30B0\u30A4\u30F3\u3057\u307E\u3059\uFF08\u30AC\u30B9\u4EE3\u306F\u304B\u304B\u308A\u307E\u305B\u3093\uFF09

URI: ${SITE}
Version: 1
Chain ID: 1
Nonce: ${nonce}
Issued At: ${issuedAt}`;
}
function recoverAddress(message, signature) {
  const msg = enc.encode(message);
  const prefix = enc.encode("Ethereum Signed Message:\n" + msg.length);
  const all = new Uint8Array(prefix.length + msg.length);
  all.set(prefix);
  all.set(msg, prefix.length);
  const hash = keccak_256(all);
  const hex = signature.replace(/^0x/, "");
  if (!/^[0-9a-fA-F]{130}$/.test(hex)) throw new Error("bad signature");
  let v = parseInt(hex.slice(128, 130), 16);
  if (v >= 27) v -= 27;
  const sig = secp256k1.Signature.fromCompact(hex.slice(0, 128)).addRecoveryBit(v);
  const pub = sig.recoverPublicKey(hash).toRawBytes(false);
  const addr = keccak_256(pub.slice(1)).slice(-20);
  return "0x" + [...addr].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function walletVerify(req, env, origin) {
  let b;
  try {
    b = await req.json();
  } catch {
    return json({ error: "bad_request" }, 400);
  }
  const { address, signature, nonce, issuedAt, exp, mac } = b || {};
  if (typeof address !== "string" || !/^0x[0-9a-fA-F]{40}$/.test(address)) return json({ error: "address" }, 400);
  if (typeof exp !== "number" || exp < Date.now()) return json({ error: "expired" }, 400);
  if (mac !== await hmac2(env, nonce + "|" + issuedAt + "|" + exp)) return json({ error: "nonce" }, 400);
  let who;
  try {
    who = recoverAddress(walletMessage(address, nonce, issuedAt, origin), String(signature || ""));
  } catch {
    return json({ error: "signature" }, 400);
  }
  if (who !== address.toLowerCase()) return json({ error: "signature" }, 400);
  const token = await firebaseCustomToken(env, "w_" + who, { wa: who });
  return json({ token });
}
async function login(url, env) {
  const origin = siteOf(url.searchParams.get("site") || "") || DEFAULT_ORIGIN;
  if (await xPaused(env)) return back("error=paused", origin);
  const si = Object.keys(SITES).indexOf(origin);
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const challenge = b64url(await crypto.subtle.digest("SHA-256", enc.encode(verifier)));
  const state = b64url(crypto.getRandomValues(new Uint8Array(16)));
  const a = new URL("https://x.com/i/oauth2/authorize");
  a.search = new URLSearchParams({
    response_type: "code",
    client_id: env.X_CLIENT_ID,
    redirect_uri: url.origin + "/callback",
    scope: "users.read tweet.read",
    state,
    code_challenge: challenge,
    code_challenge_method: "S256"
  }).toString();
  return new Response(null, {
    status: 302,
    headers: {
      Location: a.toString(),
      "Set-Cookie": `xl=${state}.${verifier}.${si}; Path=/callback; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
      "Cache-Control": "no-store"
    }
  });
}
async function callback(req, url, env) {
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const m = (req.headers.get("Cookie") || "").match(/(?:^|;\s*)xl=([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)(?:\.(\d+))?/);
  const origin = m && Object.keys(SITES)[+m[3]] || DEFAULT_ORIGIN;
  if (url.searchParams.get("error")) return back("error=denied", origin);
  if (!code || !state || !m || m[1] !== state) return back("error=state", origin);
  const verifier = m[2];
  const tr = await fetch("https://api.x.com/2/oauth2/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: "Basic " + btoa(env.X_CLIENT_ID + ":" + env.X_CLIENT_SECRET)
    },
    body: new URLSearchParams({
      code,
      grant_type: "authorization_code",
      redirect_uri: url.origin + "/callback",
      code_verifier: verifier,
      client_id: env.X_CLIENT_ID
    })
  });
  if (!tr.ok) {
    const t = await tr.text();
    console.log("token", tr.status, t);
    if (outOfCredit(tr.status, t)) {
      await pauseX(env, "token " + tr.status);
      return back("error=paused", origin);
    }
    return back("error=token", origin);
  }
  const { access_token } = await tr.json();
  const ur = await fetch("https://api.x.com/2/users/me", { headers: { Authorization: "Bearer " + access_token } });
  if (!ur.ok) {
    const t = await ur.text();
    console.log("me", ur.status, t);
    if (outOfCredit(ur.status, t)) {
      await pauseX(env, "me " + ur.status);
      return back("error=paused", origin);
    }
    return back("error=me", origin);
  }
  const { data } = await ur.json();
  if (!data || !/^\d+$/.test(data.id)) return back("error=me", origin);
  fetch("https://api.x.com/2/oauth2/revoke", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: "Basic " + btoa(env.X_CLIENT_ID + ":" + env.X_CLIENT_SECRET)
    },
    body: new URLSearchParams({ token: access_token, token_type_hint: "access_token" })
  }).catch(() => {
  });
  const token = await firebaseCustomToken(env, "x_" + data.id, {
    xid: data.id,
    xh: String(data.username || "").slice(0, 15),
    xn: String(data.name || data.username || "").slice(0, 50)
  });
  return back("xt=" + token, origin);
}
function readServiceAccount(raw) {
  try {
    const j = JSON.parse(raw);
    if (j.client_email && j.private_key) return j;
  } catch {
  }
  const email = (raw.match(/"client_email"\s*:\s*"([^"]+)"/) || [])[1];
  const key = (raw.match(/"private_key"\s*:\s*"([^"]+)"/) || [])[1];
  if (!email || !key) throw new Error("FB_SERVICE_ACCOUNT is not readable");
  return { client_email: email, private_key: key };
}
var PROJECT = "jpyc-map";
var FS = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
var BACKUP_COLS = ["spots", "online", "chat", "users", "admins", "reports", "contact", "tips", "claims", "sbt"];
var BACKUP_DAYS = 30;
async function signJwt(env, payload) {
  const sa = readServiceAccount(env.FB_SERVICE_ACCOUNT);
  const input = b64urlStr(JSON.stringify({ alg: "RS256", typ: "JWT" })) + "." + b64urlStr(JSON.stringify({ iss: sa.client_email, ...payload }));
  const pem = sa.private_key.replace(/\\n/g, "\n").replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  return input + "." + b64url(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, enc.encode(input)));
}
async function googleToken(env) {
  const now = Math.floor(Date.now() / 1e3);
  const assertion = await signJwt(env, { scope: "https://www.googleapis.com/auth/datastore", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 });
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: "grant_type=" + encodeURIComponent("urn:ietf:params:oauth:grant-type:jwt-bearer") + "&assertion=" + assertion
  });
  const j = await r.json();
  if (!j.access_token) throw new Error("token " + r.status);
  return j.access_token;
}
async function listCol(tok, col) {
  const out = [];
  let page = "";
  for (let i = 0; i < 100; i++) {
    const r = await fetch(`${FS}/${col}?pageSize=300${page ? "&pageToken=" + encodeURIComponent(page) : ""}`, { headers: { authorization: "Bearer " + tok } });
    if (!r.ok) throw new Error(col + " " + r.status);
    const j = await r.json();
    out.push(...j.documents || []);
    if (!j.nextPageToken) break;
    page = j.nextPageToken;
  }
  return out;
}
async function listGroup(tok, id) {
  const r = await fetch(`${FS}:runQuery`, {
    method: "POST",
    headers: { authorization: "Bearer " + tok, "content-type": "application/json" },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: id, allDescendants: true }] } })
  });
  if (!r.ok) throw new Error(id + " " + r.status);
  return (await r.json()).map((x) => x.document).filter(Boolean);
}
var jstDate = (t = Date.now()) => new Date(t + 9 * 36e5).toISOString().slice(0, 10);
async function backup(env) {
  if (!env.STATE) throw new Error("no KV");
  const tok = await googleToken(env);
  const data = { at: Date.now(), project: PROJECT };
  for (const c of BACKUP_COLS) data[c] = await listCol(tok, c);
  data.comments = await listGroup(tok, "comments");
  const counts = Object.fromEntries([...BACKUP_COLS, "comments"].map((c) => [c, data[c].length]));
  const day = jstDate();
  await env.STATE.put("backup:" + day, JSON.stringify(data), { expirationTtl: BACKUP_DAYS * 86400 + 3600 });
  await env.STATE.put("backup:last", JSON.stringify({ day, at: data.at, counts }));
  return { day, counts };
}
async function backupOnce(env) {
  try {
    const last = JSON.parse(await env.STATE.get("backup:last") || "null");
    if (last && last.day === jstDate()) return { ok: true, already: true, ...last };
  } catch {
  }
  try {
    return { ok: true, ...await backup(env) };
  } catch (e) {
    console.log("backup", e && e.message);
    return { ok: false, error: String(e && e.message || e) };
  }
}
async function firebaseCustomToken(env, uid, claims) {
  const sa = readServiceAccount(env.FB_SERVICE_ACCOUNT);
  const now = Math.floor(Date.now() / 1e3);
  const header = { alg: "RS256", typ: "JWT" };
  const payload = {
    iss: sa.client_email,
    sub: sa.client_email,
    aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit",
    iat: now,
    exp: now + 3600,
    uid,
    claims
  };
  const input = b64urlStr(JSON.stringify(header)) + "." + b64urlStr(JSON.stringify(payload));
  const pem = sa.private_key.replace(/\\n/g, "\n").replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, enc.encode(input));
  return input + "." + b64url(sig);
}
async function pushCleanup(env) {
  if (!env.STATE) return;
  for (const prefix of ["sub:", "msg:", "push:"]) {
    let cursor;
    do {
      const l = await env.STATE.list({ prefix, cursor });
      for (const k of l.keys) await env.STATE.delete(k.name);
      cursor = l.list_complete ? null : l.cursor;
    } while (cursor);
  }
}
var PREF_NAMES = ["\u5317\u6D77\u9053", "\u9752\u68EE\u770C", "\u5CA9\u624B\u770C", "\u5BAE\u57CE\u770C", "\u79CB\u7530\u770C", "\u5C71\u5F62\u770C", "\u798F\u5CF6\u770C", "\u8328\u57CE\u770C", "\u6803\u6728\u770C", "\u7FA4\u99AC\u770C", "\u57FC\u7389\u770C", "\u5343\u8449\u770C", "\u6771\u4EAC\u90FD", "\u795E\u5948\u5DDD\u770C", "\u65B0\u6F5F\u770C", "\u5BCC\u5C71\u770C", "\u77F3\u5DDD\u770C", "\u798F\u4E95\u770C", "\u5C71\u68A8\u770C", "\u9577\u91CE\u770C", "\u5C90\u961C\u770C", "\u9759\u5CA1\u770C", "\u611B\u77E5\u770C", "\u4E09\u91CD\u770C", "\u6ECB\u8CC0\u770C", "\u4EAC\u90FD\u5E9C", "\u5927\u962A\u5E9C", "\u5175\u5EAB\u770C", "\u5948\u826F\u770C", "\u548C\u6B4C\u5C71\u770C", "\u9CE5\u53D6\u770C", "\u5CF6\u6839\u770C", "\u5CA1\u5C71\u770C", "\u5E83\u5CF6\u770C", "\u5C71\u53E3\u770C", "\u5FB3\u5CF6\u770C", "\u9999\u5DDD\u770C", "\u611B\u5A9B\u770C", "\u9AD8\u77E5\u770C", "\u798F\u5CA1\u770C", "\u4F50\u8CC0\u770C", "\u9577\u5D0E\u770C", "\u718A\u672C\u770C", "\u5927\u5206\u770C", "\u5BAE\u5D0E\u770C", "\u9E7F\u5150\u5CF6\u770C", "\u6C96\u7E04\u770C"];
var DC_COLS = [
  // 新しく登録されたお店（地図・ネット）
  ["spots", (f, id) => ({ title: "\u{1F4CD} \u65B0\u3057\u3044\u304A\u5E97\u304C\u5730\u56F3\u306B\u767B\u9332\u3055\u308C\u307E\u3057\u305F", lines: [`${f.name || ""}\uFF08${PREF_NAMES[(+f.pref || 0) - 1] || ""}\u30FB${f.cat || ""}\uFF09`, f.addr && `\u4F4F\u6240\uFF1A${f.addr}`, f.how && `\u6255\u3044\u65B9\uFF1A${f.how}`], link: `https://jpyc-map.pages.dev/s/${encodeURIComponent(id)}` })],
  ["online", (f) => ({ title: "\u{1F6CD}\uFE0F \u65B0\u3057\u3044\u30CD\u30C3\u30C8\u306E\u304A\u5E97\u304C\u767B\u9332\u3055\u308C\u307E\u3057\u305F", lines: [`${f.name || ""}\uFF08${f.genre || ""}\uFF09`, f.url && f.url, f.note && `\u3072\u3068\u3053\u3068\uFF1A${f.note}`], link: "https://jpyc-map.pages.dev/" })],
  ["tips", (f) => ({ title: "\u{1F4A1} \u304A\u5E97\u306E\u60C5\u5831\u63D0\u4F9B", lines: [f.name && `\u5E97\u540D\uFF1A${f.name}`, f.place && `\u5834\u6240\uFF1A${f.place}`, f.fetched && `\u{1F4C4} ${f.fetched}`, f.note && `\u3072\u3068\u3053\u3068\uFF1A${f.note}`, f.url && f.url, f.byUid ? `\u{1F464} \u63D0\u4F9B\uFF1A${f.byName || "\uFF08\u8868\u793A\u540D\u306A\u3057\uFF09"}${f.byXh ? ` @${f.byXh}` : ""}` : "\u{1F464} \u63D0\u4F9B\uFF1A\u30ED\u30B0\u30A4\u30F3\u306A\u3057"] })],
  ["claims", (f) => ({ title: f.kind === "online" ? "\u{1F3EA} \u30AA\u30FC\u30CA\u30FC\u7533\u8ACB\uFF08\u30CD\u30C3\u30C8\u306E\u304A\u5E97\uFF09" : "\u{1F3EA} \u30AA\u30FC\u30CA\u30FC\u7533\u8ACB", lines: [`\u304A\u5E97\uFF1A${f.spotName || ""}`, `\u7533\u8ACB\u3057\u305F\u4EBA\uFF1A${f.name || ""}`, f.via === "dm" ? "\u{1F4AC} \u904B\u55B6\u3068DM\u6E08\u307F\uFF08DM\u306E\u76F8\u624B\u3068\u540C\u3058\u30A2\u30AB\u30A6\u30F3\u30C8\u304B\u78BA\u8A8D\uFF09" : `\u78BA\u8A8D\u306E\u8A00\u8449\uFF1A${f.code || ""}`, f.proof] })],
  ["reports", (f) => ({ title: f.reason === "review" ? "\u{1F6A9} \u53E3\u30B3\u30DF\u306E\u901A\u5831" : "\u{1F6A9} \u770B\u677F\u306E\u901A\u5831", lines: [`\u304A\u5E97\uFF1A${f.spotName || ""}`, f.note && `\u5185\u5BB9\uFF1A${f.note}`] })],
  ["contact", () => ({ title: "\u2709\uFE0F \u304A\u554F\u3044\u5408\u308F\u305B", lines: ["\u5185\u5BB9\u306F\u7BA1\u7406\u753B\u9762\u3067\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044"] })],
  ["sbt", (f) => ({ title: "\u{1F438} \u8A18\u5FF5SBT\u306E\u7533\u8ACB", lines: [`\u968E\u7D1A\uFF1A${f.tier || ""}`, f.nick && `\u30CB\u30C3\u30AF\u30CD\u30FC\u30E0\uFF1A${f.nick}`, "\u30A6\u30A9\u30EC\u30C3\u30C8\u30A2\u30C9\u30EC\u30B9\u306F\u7BA1\u7406\u753B\u9762\u3067\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044"] })]
];
var fsVal = (v) => v == null ? "" : v.stringValue ?? v.timestampValue ?? v.integerValue ?? v.doubleValue ?? "";
var fsAt = (v) => v == null ? 0 : v.timestampValue ? Date.parse(v.timestampValue) || 0 : +(v.integerValue ?? v.doubleValue ?? 0) || 0;
async function dcPost(env, content) {
  try {
    const r = await fetch(env.DISCORD_WEBHOOK, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ username: "JPYC\u30C4\u30AB\u30A8\u30EBMAP", content: content.slice(0, 1900), allowed_mentions: { parse: [] } }) });
    if (!r.ok) console.log("discord post", r.status);
    return r.ok;
  } catch (e) {
    console.log("discord post", e && e.message);
    return false;
  }
}
async function discordPoll(env) {
  if (!env.DISCORD_WEBHOOK) return;
  await env.STATE.put("dc:lastrun", String(Date.now()));
  const tok = await googleToken(env);
  let sent = 0;
  for (const [col, fmt] of DC_COLS) {
    const key = "dc:seen:" + col, lastS = await env.STATE.get(key), last = lastS ? +lastS : 0;
    const r = await fetch(`${FS}/${col}?orderBy=at%20desc&pageSize=10`, { headers: { authorization: "Bearer " + tok } });
    if (!r.ok) {
      console.log("dc list", col, r.status);
      continue;
    }
    const docs = ((await r.json()).documents || []).map((d) => ({ id: String(d.name || "").split("/").pop(), at: fsAt(d.fields?.at), f: Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, String(fsVal(v))])) })).filter((d) => d.at);
    const newest = docs.reduce((m, d) => d.at > m ? d.at : m, last);
    if (!lastS) {
      await env.STATE.put(key, String(newest || Date.now()));
      continue;
    }
    for (const d of docs.filter((d2) => d2.at > last).reverse()) {
      if (sent >= 15) break;
      const m = fmt(d.f, d.id);
      const text = `**${m.title}**
` + m.lines.filter(Boolean).map((l) => clip(l, 300).replace(/@/g, "\uFF20")).join("\n") + (m.link ? `
\u2192 ${m.link}` : "\n\u2192 https://jpyc-map.pages.dev/ \uFF08\u7BA1\u7406\u753B\u9762\u3067\u78BA\u8A8D\uFF09");
      if (await dcPost(env, text)) sent++;
    }
    if (newest > last) await env.STATE.put(key, String(newest));
  }
}
async function discordTest(env) {
  if (!env.DISCORD_WEBHOOK) return { ok: false, error: "DISCORD_WEBHOOK \u304C\u5165\u3063\u3066\u3044\u307E\u305B\u3093" };
  if (await env.STATE.get("dc:test")) return { ok: false, error: "\u8A66\u3057\u306E\u6295\u7A3F\u306F10\u5206\u306B1\u56DE\u307E\u3067\u3067\u3059" };
  await env.STATE.put("dc:test", "1", { expirationTtl: 600 });
  return { ok: await dcPost(env, "\u2705 JPYC\u30C4\u30AB\u30A8\u30EBMAP \u3068\u3064\u306A\u304C\u308A\u307E\u3057\u305F\u3002\u65B0\u3057\u3044\u304A\u5E97\u306E\u767B\u9332\u3068\u3001\u904B\u55B6\u3078\u306E\u304A\u77E5\u3089\u305B\uFF08\u60C5\u5831\u63D0\u4F9B\u30FB\u30AA\u30FC\u30CA\u30FC\u7533\u8ACB\u30FB\u901A\u5831\u30FB\u304A\u554F\u3044\u5408\u308F\u305B\uFF09\u304C\u3001\u3053\u3053\u306B\u5C4A\u304D\u307E\u3059\u3002") };
}
var mailConfigured = (env) => !!(env && String(env.RESEND_API_KEY || "").trim() && String(env.NOTIFY_EMAIL || "").trim());
async function resendSend(env, mail) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: "Bearer " + String(env.RESEND_API_KEY).trim(), "content-type": "application/json" },
    body: JSON.stringify({ from: sbtMailFrom(env.RESEND_FROM), to: [String(env.NOTIFY_EMAIL).trim()], subject: mail.subject, text: mail.text })
  });
  try {
    await r.text();
  } catch {
  }
  if (!r.ok) console.log("resend", r.status);
  return r.ok;
}
async function sendSbtClaimMail(env, info) {
  try {
    if (!mailConfigured(env)) return;
    await resendSend(env, sbtClaimMail(info));
  } catch (e) {
    console.log("sbt mail", e && e.message);
  }
}
function queueSbtMail(env, ctx, info) {
  if (!mailConfigured(env)) return;
  const job = sendSbtClaimMail(env, info);
  try {
    if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(job);
  } catch (e) {
    console.log("sbt mail", e && e.message);
  }
}
async function mailTest(env) {
  if (!mailConfigured(env)) return { ok: false, error: "RESEND_API_KEY \u3068 NOTIFY_EMAIL \u304C\u5165\u3063\u3066\u3044\u307E\u305B\u3093" };
  if (!env.STATE) return { ok: false, error: "\u3044\u307E\u8A66\u305B\u307E\u305B\u3093" };
  try {
    if (await env.STATE.get("mail:test")) return { ok: false, error: "\u8A66\u3057\u306E\u30E1\u30FC\u30EB\u306F5\u5206\u306B1\u56DE\u307E\u3067\u3067\u3059" };
    await env.STATE.put("mail:test", "1", { expirationTtl: 300 });
  } catch (e) {
    console.log("mail test", e && e.message);
    return { ok: false, error: "\u3044\u307E\u8A66\u305B\u307E\u305B\u3093" };
  }
  try {
    return await resendSend(env, sbtTestMail()) ? { ok: true } : { ok: false, error: "\u9001\u4FE1\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F" };
  } catch (e) {
    console.log("mail test", e && e.message);
    return { ok: false, error: "\u9001\u4FE1\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F" };
  }
}
var clip = (v, n) => [...String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim()].slice(0, n).join("");
var stripTags = (h) => h.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&mdash;/g, "\u2014").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
async function peek(link) {
  try {
    const u = new URL(link);
    if (u.protocol !== "https:" || /^(localhost|[\d.]+|\[.*\])$/i.test(u.hostname) || !u.hostname.includes(".")) return "";
    const ctl = AbortSignal.timeout(4e3);
    if (/^(www\.|mobile\.)?(x|twitter)\.com$/i.test(u.hostname) && /\/status\/\d+/.test(u.pathname)) {
      const r2 = await fetch("https://publish.twitter.com/oembed?omit_script=1&dnt=1&url=" + encodeURIComponent(link), { signal: ctl });
      if (!r2.ok) return "";
      const j = await r2.json();
      return clip(`[X] ${j.author_name || ""}\uFF1A${stripTags(String(j.html || "").replace(/<\/p>[\s\S]*$/i, ""))}`, 400);
    }
    const r = await fetch(link, { signal: ctl, redirect: "follow", headers: { "user-agent": "Mozilla/5.0 (compatible; JPYC-Map-Tip/1.0)", accept: "text/html" } });
    if (!r.ok || !/text\/html/i.test(r.headers.get("content-type") || "")) return "";
    const reader = r.body.getReader();
    let buf = new Uint8Array(0);
    while (buf.length < 2e5) {
      const { done, value } = await reader.read();
      if (done) break;
      const n = new Uint8Array(buf.length + value.length);
      n.set(buf);
      n.set(value, buf.length);
      buf = n;
    }
    try {
      reader.cancel();
    } catch {
    }
    const html = new TextDecoder().decode(buf);
    const meta = (k) => (html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${k}["'][^>]*content=["']([^"']*)["']`, "i")) || html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${k}["']`, "i")) || [])[1] || "";
    const title = meta("og:title") || (html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || "";
    const desc = meta("og:description") || meta("description");
    return clip(stripTags([title, desc].filter(Boolean).join(" \uFF0F ")), 400);
  } catch {
    return "";
  }
}
var b64dec = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
async function idTokenPayload(tok) {
  try {
    const [h, p, sig] = String(tok || "").split(".");
    if (!h || !p || !sig) return null;
    const hd = JSON.parse(new TextDecoder().decode(b64dec(h))), pl = JSON.parse(new TextDecoder().decode(b64dec(p)));
    const now = Math.floor(Date.now() / 1e3);
    if (hd.alg !== "RS256" || pl.aud !== PROJECT || pl.iss !== "https://securetoken.google.com/" + PROJECT || !(pl.exp > now) || !(pl.iat <= now + 60) || !pl.sub) return null;
    const keys = await fetch("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com", { cf: { cacheTtl: 3600, cacheEverything: true } }).then((r) => r.json());
    const jwk = (keys.keys || []).find((k) => k.kid === hd.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64dec(sig), enc.encode(h + "." + p));
    return ok ? pl : null;
  } catch {
    return null;
  }
}
async function verifyIdToken(tok) {
  const pl = await idTokenPayload(tok);
  return pl ? String(pl.sub) : null;
}
async function tip(req, env) {
  let b;
  try {
    const t = await req.text();
    if (t.length > 4e3) return json({ error: "too_long" }, 413);
    b = JSON.parse(t);
  } catch {
    return json({ error: "bad_request" }, 400);
  }
  if (b.hp) return json({ ok: true });
  const name = clip(b.name, 60), place = clip(b.place, 120), note = clip(b.note, 300);
  let link = clip(b.url, 200);
  if (link && !/^https:\/\/[^\s<>"]+\.[^\s<>"]+$/.test(link)) link = "";
  if (!link && (!name || !place)) return json({ error: "required" }, 400);
  const ip = req.headers.get("CF-Connecting-IP") || "0";
  const ih = (await hmac2(env, "tip:" + ip)).slice(0, 16);
  const kIp = "tip:ip:" + ih, kDay = "tip:day:" + jstDate();
  const nIp = +(await env.STATE.get(kIp) || 0), nDay = +(await env.STATE.get(kDay) || 0);
  if (nIp >= 5 || nDay >= 300) return json({ error: "busy" }, 429);
  await env.STATE.put(kIp, String(nIp + 1), { expirationTtl: 3600 });
  await env.STATE.put(kDay, String(nDay + 1), { expirationTtl: 2 * 86400 });
  const fetched = link ? await peek(link) : "";
  const tok = await googleToken(env);
  let byUid = "", byName = "", byXh = "";
  const uid = b.idt ? await verifyIdToken(b.idt) : null;
  if (uid && /^[A-Za-z0-9_:-]{1,128}$/.test(uid)) {
    byUid = uid;
    try {
      const u = await fetch(`${FS}/users/${encodeURIComponent(uid)}`, { headers: { authorization: "Bearer " + tok } });
      if (u.ok) {
        const f = (await u.json()).fields || {};
        byName = clip(f.name && f.name.stringValue, 20);
        byXh = clip(f.xh && f.xh.stringValue, 15);
      }
    } catch {
    }
  }
  const fields = { name: { stringValue: name }, place: { stringValue: place }, note: { stringValue: note }, url: { stringValue: link }, fetched: { stringValue: fetched }, byUid: { stringValue: byUid }, byName: { stringValue: byName }, byXh: { stringValue: byXh }, ih: { stringValue: ih }, at: { timestampValue: (/* @__PURE__ */ new Date()).toISOString() } };
  const r = await fetch(`${FS}/tips`, { method: "POST", headers: { authorization: "Bearer " + tok, "content-type": "application/json" }, body: JSON.stringify({ fields }) });
  if (!r.ok) {
    console.log("tip", r.status, await r.text());
    return json({ error: "save" }, 500);
  }
  return json({ ok: true });
}
// 地図のお店とネットのお店、両方の「ツカエタ」を数える
async function countOkSpots(tok, uid) {
  const [a, b] = await Promise.all([countOkIn(tok, uid, "spots"), countOkIn(tok, uid, "online")]);
  return a + b;
}
async function countOkIn(tok, uid, col) {
  const r = await fetch(`${FS}:runAggregationQuery`, {
    method: "POST",
    headers: { authorization: "Bearer " + tok, "content-type": "application/json" },
    body: JSON.stringify({ structuredAggregationQuery: { structuredQuery: { from: [{ collectionId: col }], where: { fieldFilter: { field: { fieldPath: "ok" }, op: "ARRAY_CONTAINS", value: { stringValue: uid } } } }, aggregations: [{ alias: "n", count: {} }] } })
  });
  if (!r.ok) throw new Error("count " + r.status);
  const j = await r.json();
  return +((((j[0] || {}).result || {}).aggregateFields || {}).n || {}).integerValue || 0;
}
async function tiersOwnedBy(tok, uid) {
  const r = await fetch(`${FS}:runQuery`, {
    method: "POST",
    headers: { authorization: "Bearer " + tok, "content-type": "application/json" },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "sbt" }], where: { fieldFilter: { field: { fieldPath: "by" }, op: "EQUAL", value: { stringValue: uid } } }, select: { fields: [{ fieldPath: "tier" }] } } })
  });
  if (!r.ok) throw new Error("mine " + r.status);
  const owned = /* @__PURE__ */ new Set();
  for (const row of await r.json()) {
    const t = row.document && row.document.fields && row.document.fields.tier && row.document.fields.tier.stringValue;
    if (t) owned.add(t);
  }
  return owned;
}
async function sbtClaim(req, env, ctx) {
  let b;
  try {
    const t = await req.text();
    if (t.length > 4e3) return json({ error: "too_long" }, 413);
    b = JSON.parse(t);
  } catch {
    return json({ error: "bad_request" }, 400);
  }
  if (b.hp) return json({ ok: true, saved: [], already: [], locked: [] });
  const address = sbtNormAddress(b.address);
  const tiers = sbtPickTiers(b.tiers != null ? b.tiers : b.tier);
  if (!address) return json({ error: "bad_wallet" }, 400);
  if (!tiers.length) return json({ error: "bad_tier" }, 400);
  const pl = await idTokenPayload(b.idt);
  const uid = pl && /^[A-Za-z0-9_:-]{1,128}$/.test(String(pl.sub || "")) ? String(pl.sub) : "";
  if (!uid) return json({ error: "auth" }, 401);
  const xh = /^[A-Za-z0-9_]{1,15}$/.test(String(pl.xh || "")) ? String(pl.xh) : "";
  const nick = clip(b.nick, 40);
  if (!env.STATE || !env.FB_SERVICE_ACCOUNT) return json({ error: "save" }, 500);
  let ih, uh;
  try {
    ih = (await hmac2(env, "sbt:" + (req.headers.get("CF-Connecting-IP") || "0"))).slice(0, 16);
    uh = (await hmac2(env, "sbtu:" + uid)).slice(0, 16);
  } catch {
    return json({ error: "save" }, 500);
  }
  const kIp = "sbt:ip:" + ih, kUid = "sbt:uid:" + uh;
  const nIp = +(await env.STATE.get(kIp) || 0), nUid = +(await env.STATE.get(kUid) || 0);
  if (nIp >= 12 || nUid >= 8) return json({ error: "busy" }, 429);
  let tok, stamps, owned;
  try {
    tok = await googleToken(env);
    stamps = await countOkSpots(tok, uid);
    owned = await tiersOwnedBy(tok, uid);
  } catch (e) { console.log("sbt count", e && e.message); return json({ error: / 429$/.test(String(e && e.message)) ? "quota" : "save" }, / 429$/.test(String(e && e.message)) ? 503 : 500); }
  const saved = [], already = [], locked = [];
  const at = (/* @__PURE__ */ new Date()).toISOString();
  let mailed = false;
  const notify = () => {
    if (mailed || !saved.length) return;
    mailed = true;
    queueSbtMail(env, ctx, { tiers: saved, stamps, nick, xh, address, at });
  };
  for (const tier of tiers) {
    if (stamps < SBT_NEED[tier]) {
      locked.push(tier);
      continue;
    }
    if (owned.has(tier)) {
      already.push(tier);
      continue;
    }
    const id = sbtDocId(tier, address);
    const fields = {
      tier: { stringValue: tier },
      address: { stringValue: address },
      quantity: { integerValue: "1" },
      stamps: { integerValue: String(stamps) },
      nick: { stringValue: nick },
      by: { stringValue: uid },
      xh: { stringValue: xh },
      sent: { booleanValue: false },
      at: { timestampValue: at }
    };
    const r = await fetch(`${FS}/sbt?documentId=${encodeURIComponent(id)}`, { method: "POST", headers: { authorization: "Bearer " + tok, "content-type": "application/json" }, body: JSON.stringify({ fields }) });
    if (r.status === 409) {
      already.push(tier);
      continue;
    }
    if (!r.ok) {
      console.log("sbt", tier, r.status);
      notify();
      return json({ error: "save", saved, already, locked }, 500);
    }
    saved.push(tier);
    owned.add(tier);
  }
  if (saved.length) {
    notify();
    await env.STATE.put(kIp, String(nIp + 1), { expirationTtl: 3600 });
    await env.STATE.put(kUid, String(nUid + 1), { expirationTtl: 86400 });
  }
  if (!saved.length && !already.length) return json({ error: "locked", saved, already, locked, stamps }, 403);
  return json({ ok: true, saved, already, locked, stamps });
}
export {
  x_login_default as default,
  parseNews,
  recoverAddress,
  walletMessage
};
/*! Bundled license information:

@noble/hashes/esm/utils.js:
  (*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) *)

@noble/curves/esm/utils.js:
@noble/curves/esm/abstract/modular.js:
@noble/curves/esm/abstract/curve.js:
@noble/curves/esm/abstract/weierstrass.js:
@noble/curves/esm/_shortw_utils.js:
@noble/curves/esm/secp256k1.js:
  (*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) *)
*/

// ---- 訪問カウンター（暫定）。同じ端末は1日1回だけ数える（端末側で判定）。KVなので厳密ではない。
async function visitHit(env) {
  if (!env.STATE) return { ok: false };
  const kT = "cnt:total", kD = "cnt:d:" + jstDate();
  const [t, n] = await Promise.all([env.STATE.get(kT), env.STATE.get(kD)]);
  await Promise.all([env.STATE.put(kT, String((+t || 0) + 1)), env.STATE.put(kD, String((+n || 0) + 1), { expirationTtl: 40 * 86400 })]);
  return { ok: true };
}
async function visitCount(env, url) {
  const cache = globalThis.caches && globalThis.caches.default, key = new Request(url.origin + "/count-cache");
  if (cache) { const hit = await cache.match(key); if (hit) return new Response(hit.body, hit); }
  let body = { today: 0, yesterday: 0, total: 0 };
  if (env.STATE) {
    const [t, a, b] = await Promise.all([env.STATE.get("cnt:total"), env.STATE.get("cnt:d:" + jstDate()), env.STATE.get("cnt:d:" + jstDate(Date.now() - 864e5))]);
    body = { today: +a || 0, yesterday: +b || 0, total: +t || 0 };
  }
  const res = new Response(JSON.stringify(body), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=60" } });
  if (cache) { try { await cache.put(key, res.clone()); } catch {} }
  return res;
}
