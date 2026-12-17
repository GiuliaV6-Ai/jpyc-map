import { test } from "node:test";
import assert from "node:assert/strict";
import { sbtNormAddress, sbtPickTiers, sbtDocId, sbtCsv, sbtUnlocked, SBT_NEED } from "./sbt.js";

const A = "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const B = "0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";

test("wallet: 0x and 40 hex, case and spaces normalized", () => {
  assert.equal(sbtNormAddress("  0xAbCdEf0123456789aBcDef0123456789abCdEf01  "), "0xabcdef0123456789abcdef0123456789abcdef01");
  assert.equal(sbtNormAddress(A.toUpperCase()), A);
  assert.equal(sbtNormAddress("0x" + "a".repeat(39)), "");
  assert.equal(sbtNormAddress("0x" + "a".repeat(41)), "");
  assert.equal(sbtNormAddress("abcdef" + "a".repeat(34)), "");
  assert.equal(sbtNormAddress("0xgggggggggggggggggggggggggggggggggggggggg"), "");
  assert.equal(sbtNormAddress(""), "");
});

test("tiers: known only, stable order, duplicates dropped", () => {
  assert.deepEqual(sbtPickTiers(["gold", "bronze", "bronze", "nope", "silver"]), ["bronze", "silver", "gold"]);
  assert.deepEqual(sbtPickTiers("SILVER"), ["silver"]);
  assert.deepEqual(sbtPickTiers([]), []);
  assert.deepEqual(sbtPickTiers(null), []);
  assert.equal(SBT_NEED.bronze, 1);
  assert.equal(SBT_NEED.silver, 3);
  assert.equal(SBT_NEED.gold, 5);
});

test("doc id is tier plus lowercase address", () => {
  assert.equal(sbtDocId("bronze", A.toUpperCase()), "bronze_" + A);
  assert.equal(sbtDocId("gold", "0x1234"), "");
  assert.equal(sbtDocId("platinum", A), "");
});

test("unlock thresholds", () => {
  assert.equal(sbtUnlocked(0, "bronze"), false);
  assert.equal(sbtUnlocked(1, "bronze"), true);
  assert.equal(sbtUnlocked(2, "silver"), false);
  assert.equal(sbtUnlocked(3, "silver"), true);
  assert.equal(sbtUnlocked(4, "gold"), false);
  assert.equal(sbtUnlocked(5, "gold"), true);
});

test("thirdweb csv is address,quantity and deduped", () => {
  const csv = sbtCsv([
    { address: A.toUpperCase(), tier: "bronze", quantity: 1 },
    { address: A, tier: "bronze", quantity: 1 },
    { address: "not-a-wallet", tier: "silver" },
    { address: B, tier: "gold" },
  ]);
  assert.equal(csv, "address,quantity\n" + A + ",1\n" + B + ",1\n");
  assert.equal(sbtCsv([]), "address,quantity\n");
  assert.equal(sbtCsv([{ address: A, tier: "nope" }]), "address,quantity\n");
});
