import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { makeQr, decodeQr } from "./qr.js";
import { popPageUrl, popCopy, popChains } from "./pop-card.js";

const SHOP = "https://jpyc-map.pages.dev/s/sampleCafe";
// 独立したQR実装と行列が一致したバイトモード（誤り訂正Q）のダイジェスト。
const GOLDEN = "4322295dccb7932f0a25eaec229ff6c60d7f3dd2955037186df0e93eb9c61ef2";

test("shop page QR decodes to the exact /s/<id> URL", () => {
  for (const id of ["sampleCafe", "shop_1-2", "a".repeat(64)]) {
    const url = popPageUrl(id);
    assert.equal(url, "https://jpyc-map.pages.dev/s/" + id);
    const qr = makeQr(url, { ecc: "Q" });
    assert.equal(decodeQr(qr), url);
    assert.equal(qr.modules.length, qr.size * qr.size);
    assert.ok(qr.modules[0] === 1);
  }
});

test("sample shop QR matches the known-good matrix", () => {
  const qr = makeQr(SHOP);
  assert.equal(decodeQr(qr), SHOP);
  assert.equal(createHash("sha256").update(qr.modules).digest("hex"), GOLDEN);
});

test("pop copy keeps the Japanese counter wording", () => {
  assert.equal(popCopy("ja").headline, "JPYC使えます");
  assert.equal(popCopy("ja").footer, "JPYCツカエルMAP 掲載店");
  assert.equal(popCopy("ja").scan, "スマホで読み取るとお店ページ・地図が開きます");
  assert.match(popCopy("en").headline, /JPYC/);
  assert.match(popCopy("ko").headline, /JPYC/);
  assert.deepEqual(popChains(["Kaia", "Nope", "Polygon", "Polygon"]), ["Polygon", "Kaia"]);
  assert.equal(popPageUrl("../etc"), "");
  assert.equal(popPageUrl(""), "");
});
