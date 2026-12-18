import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { HOWS, NETS, LIST_FILTER_IDS, filterShops, mapFilterState, clearedMapFilters } from "./filter.js";

// 架空のお店だけで確かめる
const shops = [
  { id: "t1", how: "店頭でQR・アドレス提示", payNet: ["Polygon", "Kaia"], pref: 13, mobile: false },
  { id: "t2", how: "店頭でQR・アドレス提示", payNet: ["Ethereum"], pref: 13, mobile: false },
  { id: "t3", how: "ECサイト決済", payNet: ["Polygon"], pref: 27, mobile: false },
  { id: "t4", how: "請求書・送金", payNet: [], pref: 1, mobile: false },
  { id: "t5", how: "Rejiレジ（金額入りQR）", payNet: ["Polygon"], pref: 13, mobile: true },
  { id: "t6", how: "その他", pref: 13, mobile: false },
];
const ids = list => list.map(s => s.id);
const mode = (s, mo) => (mo === "fixed" && !s.mobile) || (mo === "mobile" && s.mobile);

test("payment method options stay the same five values", () => {
  assert.deepEqual(HOWS, ["店頭でQR・アドレス提示", "Rejiレジ（金額入りQR）", "請求書・送金", "ECサイト決済", "その他"]);
  assert.deepEqual(NETS, ["Ethereum", "Polygon", "Avalanche", "Kaia"]);
});

test("how filter keeps only shops with that payment method", () => {
  assert.deepEqual(ids(filterShops(shops, { how: "店頭でQR・アドレス提示" }, mode)), ["t1", "t2"]);
  assert.deepEqual(ids(filterShops(shops, { how: "ECサイト決済" }, mode)), ["t3"]);
  assert.deepEqual(ids(filterShops(shops, { how: "" }, mode)), ids(shops));
});

test("chain, payment method and shop type combine with AND", () => {
  assert.deepEqual(ids(filterShops(shops, { ch: "Polygon" }, mode)), ["t1", "t3", "t5"]);
  assert.deepEqual(ids(filterShops(shops, { ch: "Polygon", how: "店頭でQR・アドレス提示" }, mode)), ["t1"]);
  assert.deepEqual(ids(filterShops(shops, { ch: "Polygon", how: "店頭でQR・アドレス提示", mo: "fixed" }, mode)), ["t1"]);
  assert.deepEqual(ids(filterShops(shops, { ch: "Polygon", how: "Rejiレジ（金額入りQR）", mo: "fixed" }, mode)), []);
  assert.deepEqual(ids(filterShops(shops, { ch: "Polygon", how: "Rejiレジ（金額入りQR）", mo: "mobile" }, mode)), ["t5"]);
  assert.deepEqual(ids(filterShops(shops, { ch: "Kaia", p: "27" }, mode)), []);
});

test("map filter button state counts quick filter, chain and payment method", () => {
  assert.deepEqual(mapFilterState({}), { quick: "", chain: "", how: "", count: 0, active: false });
  assert.equal(mapFilterState({ fn: "Polygon" }).count, 1);
  assert.equal(mapFilterState({ fh: "その他" }).how, "その他");
  assert.equal(mapFilterState({ fm: "open", fn: "Kaia" }).count, 2);
  assert.equal(mapFilterState({ fm: "open", fn: "Kaia", fh: "その他" }).count, 3);
  // 一覧だけで選べるお店の種類（固定のお店だけ など）は地図の「絞る」には数えない
  assert.equal(mapFilterState({ fm: "fixed" }).active, false);
});

test("clearing the map menu resets quick filter, chain and payment method", () => {
  const c = clearedMapFilters();
  assert.deepEqual(c, { fm: "", fn: "", fh: "" });
  assert.equal(mapFilterState(c).active, false);
  assert.deepEqual(ids(filterShops(shops, { mo: c.fm, ch: c.fn, how: c.fh }, mode)), ids(shops));
});

test("list filter ids include the chain and payment method selects", () => {
  assert.ok(LIST_FILTER_IDS.includes("fn"));
  assert.ok(LIST_FILTER_IDS.includes("fh"));
  const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
  assert.match(html, /<select id="fh" aria-label="払い方"><option value="">すべての払い方<\/option><\/select>/);
  const app = readFileSync(new URL("./app.js", import.meta.url), "utf8");
  assert.match(app, /data-mcn=/);
  assert.match(app, /data-mch=/);
});
