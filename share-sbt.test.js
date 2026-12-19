import { test } from "node:test";
import assert from "node:assert/strict";
import { sbtProgressLine, tsukaetaShareText, stampBookShareText, xPostUrl, xWeight } from "./share-sbt.js";

const JA = [
  [0, ["あと1軒でブロンズSBT🐸"]],
  [1, ["ブロンズSBT達成🐸", "あと2軒でシルバーSBT"]],
  [2, ["あと1軒でシルバーSBT🐸"]],
  [3, ["シルバーSBT達成🐸", "あと2軒でゴールド"]],
  [4, ["あと1軒でゴールドSBT🐸"]],
  [5, ["ゴールドSBT達成🐸", "あと5軒でプラチナ"]],
  [8, ["あと2軒でプラチナSBT🐸"]],
  [10, ["プラチナSBT達成🐸", "あと10軒でダイヤモンド"]],
  [19, ["あと1軒でダイヤモンドSBT🐸"]],
  [20, ["ダイヤモンドSBT達成🐸", "あと10軒でレインボー"]],
  [29, ["あと1軒でレインボーSBT🐸"]],
  [30, ["レインボーSBT達成🐸", "全6種コンプリート！"]],
  [45, ["レインボーSBT達成🐸", "全6種コンプリート！"]],
];

test("tsukaeta share names the Frog BO SBT tier and stays within X", () => {
  for (const [n, bits] of JA) {
    const text = tsukaetaShareText({ name: "サンプル喫茶", count: n, lang: "ja" });
    for (const bit of bits) assert.ok(text.includes(bit), `${n}: ${text}`);
    assert.ok(text.includes("#JPYCツカエルMAP"));
    assert.ok(text.includes("サンプル喫茶"));
    assert.ok(xWeight(text) + 23 <= 280, `${xWeight(text)} ${text}`);
  }
  const long = tsukaetaShareText({ name: "あ".repeat(80), count: 1, lang: "ja" });
  assert.equal(long.split("でJPYC")[0].length, 60);
  assert.ok(xWeight(long) + 23 <= 280);
  const en = tsukaetaShareText({ name: "Sample Cafe", count: 3, lang: "en" });
  assert.match(en, /Silver SBT unlocked/);
  assert.match(en, /2 shops to Gold/);
  assert.match(en, /#JPYCツカエルMAP/);
  const ko = tsukaetaShareText({ name: "샘플", count: 4, lang: "ko" });
  assert.match(ko, /골드 SBT까지 1곳/);
  assert.match(ko, /#JPYCツカエルMAP/);
});

test("stamp book share names the tier, rank, and hashtags", () => {
  const text = stampBookShareText({ count: 3, rank: "修行中", lang: "ja" });
  assert.match(text, /3軒/);
  assert.match(text, /修行中/);
  assert.match(text, /シルバーSBT達成🐸/);
  assert.match(text, /あと2軒でゴールド/);
  assert.match(text, /#JPYC #JPYCツカエルMAP/);
  assert.ok(xWeight(text) + 23 <= 280);
  const url = xPostUrl(text, "https://jpyc-map.pages.dev/");
  assert.match(url, /^https:\/\/x\.com\/intent\/post\?/);
  const q = new URL(url);
  assert.equal(q.searchParams.get("text"), text);
  assert.equal(q.searchParams.get("url"), "https://jpyc-map.pages.dev/");
  const done = stampBookShareText({ count: 5, rank: "一人前", lang: "ja" });
  assert.match(done, /ゴールドSBT達成🐸！あと5軒でプラチナ/);
  assert.match(stampBookShareText({ count: 30, rank: "一人前", lang: "ja" }), /レインボーSBT達成🐸（全6種コンプリート！）/);
  assert.match(stampBookShareText({ count: 12, rank: "一人前", lang: "en" }), /8 shops to Diamond SBT/);
  assert.match(stampBookShareText({ count: 25, rank: "一人前", lang: "ko" }), /레인보우 SBT까지 5곳/);
  const en = stampBookShareText({ count: 1, rank: "見習い", lang: "en" });
  assert.match(en, /Bronze SBT unlocked/);
  assert.match(en, /apprentice/);
  const ko = stampBookShareText({ count: 2, rank: "見習い", lang: "ko" });
  assert.match(ko, /실버 SBT까지 1곳/);
  assert.match(ko, /입문/);
  assert.equal(sbtProgressLine(4, "ja"), "あと1軒でゴールドSBT🐸");
});
