import { test } from "node:test";
import assert from "node:assert/strict";
import { SBT_ORDER, sbtNormAddress, sbtPickTiers, sbtDocId, sbtCsv, sbtUnlocked, SBT_NEED, sbtTierLabel, sbtShortAddress, sbtMailFrom, sbtJstStamp, sbtClaimMail, sbtTestMail, SBT_MAIL_FROM } from "./sbt.js";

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
  assert.equal(SBT_NEED.platinum, 10);
  assert.equal(SBT_NEED.diamond, 20);
  assert.equal(SBT_NEED.rainbow, 30);
  assert.deepEqual([...SBT_ORDER], ["bronze", "silver", "gold", "platinum", "diamond", "rainbow"]);
  assert.deepEqual(sbtPickTiers(["rainbow", "platinum", "gold", "diamond", "silver", "bronze", "platinum"]), ["bronze", "silver", "gold", "platinum", "diamond", "rainbow"]);
  assert.deepEqual(sbtPickTiers("Diamond"), ["diamond"]);
});

test("doc id is tier plus lowercase address", () => {
  assert.equal(sbtDocId("bronze", A.toUpperCase()), "bronze_" + A);
  assert.equal(sbtDocId("gold", "0x1234"), "");
  assert.equal(sbtDocId("platinum", A.toUpperCase()), "platinum_" + A);
  assert.equal(sbtDocId("diamond", A), "diamond_" + A);
  assert.equal(sbtDocId("RAINBOW", A), "");
  assert.equal(sbtDocId("rainbow", A), "rainbow_" + A);
});

test("unlock thresholds", () => {
  assert.equal(sbtUnlocked(0, "bronze"), false);
  assert.equal(sbtUnlocked(1, "bronze"), true);
  assert.equal(sbtUnlocked(2, "silver"), false);
  assert.equal(sbtUnlocked(3, "silver"), true);
  assert.equal(sbtUnlocked(4, "gold"), false);
  assert.equal(sbtUnlocked(5, "gold"), true);
  assert.equal(sbtUnlocked(9, "platinum"), false);
  assert.equal(sbtUnlocked(10, "platinum"), true);
  assert.equal(sbtUnlocked(19, "diamond"), false);
  assert.equal(sbtUnlocked(20, "diamond"), true);
  assert.equal(sbtUnlocked(29, "rainbow"), false);
  assert.equal(sbtUnlocked(30, "rainbow"), true);
  assert.equal(sbtUnlocked(30, "unknown"), false);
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
  assert.equal(sbtCsv([{ address: A, tier: "platinum" }, { address: B, tier: "rainbow" }, { address: A, tier: "diamond" }]), "address,quantity\n" + A + ",1\n" + B + ",1\n");
});

test("tier labels are Japanese and unknown tiers are blank", () => {
  assert.equal(sbtTierLabel("bronze"), "ブロンズ");
  assert.equal(sbtTierLabel("SILVER"), "シルバー");
  assert.equal(sbtTierLabel("gold"), "ゴールド");
  assert.equal(sbtTierLabel("platinum"), "プラチナ");
  assert.equal(sbtTierLabel("Diamond"), "ダイヤモンド");
  assert.equal(sbtTierLabel("rainbow"), "レインボー");
  assert.equal(sbtTierLabel("mythic"), "");
  assert.equal(sbtTierLabel(""), "");
});

test("wallet is shortened and the full address stays out of the mail", () => {
  const full = "0x1234567890abcdef1234567890abcdef1234abcd";
  assert.equal(sbtShortAddress(full.toUpperCase()), "0x1234…abcd");
  assert.equal(sbtShortAddress("0x1234"), "");
  assert.equal(sbtShortAddress(A), "0xaaaa…aaaa");
});

test("claim mail names the tiers, stamps, and optional nickname", () => {
  const full = "0x1234567890abcdef1234567890abcdef1234abcd";
  const at = Date.parse("2026-12-17T03:04:05Z");
  assert.equal(sbtJstStamp(at), "2026-12-17 12:04:05");
  const mail = sbtClaimMail({ tiers: ["gold", "bronze", "nope"], stamps: 5, nick: "テスト", xh: "fan123", address: full, at });
  assert.equal(mail.subject, "【JPYCツカエルMAP】記念SBTの申請が届きました（ブロンズ・ゴールド）");
  assert.match(mail.text, /申請された階級：ブロンズ、ゴールド/);
  assert.match(mail.text, /ツカエタ数：5/);
  assert.match(mail.text, /ニックネーム：テスト/);
  assert.match(mail.text, /X：@fan123/);
  assert.match(mail.text, /ウォレット：0x1234…abcd/);
  assert.equal(mail.text.includes(full), false);
  assert.match(mail.text, /全アドレスは、管理画面にあります/);
  assert.match(mail.text, /申請日時：2026-12-17 12:04:05（日本時間）/);
  assert.match(mail.text, /https:\/\/jpyc-map\.pages\.dev\//);
  assert.match(mail.text, /「管理」タブを開き、Thirdweb用のCSVをダウンロードしてください。/);
  assert.equal(mail.text.includes("bronze"), false);
  assert.equal(mail.text.includes("gold"), false);
});

test("claim mail omits nickname and X when they are blank", () => {
  const mail = sbtClaimMail({ tiers: ["silver"], stamps: 3, nick: "  ", xh: "", address: A, at: "2026-12-17T00:00:00Z" });
  assert.equal(mail.subject, "【JPYCツカエルMAP】記念SBTの申請が届きました（シルバー）");
  assert.equal(mail.text.includes("ニックネーム"), false);
  assert.equal(mail.text.includes("X："), false);
  assert.match(mail.text, /ツカエタ数：3/);
  assert.match(mail.text, /申請日時：2026-12-17 09:00:00（日本時間）/);
});

test("from address falls back to Resend's shared sender", () => {
  assert.equal(SBT_MAIL_FROM, "JPYCツカエルMAP <onboarding@resend.dev>");
  assert.equal(sbtMailFrom(""), SBT_MAIL_FROM);
  assert.equal(sbtMailFrom("   "), SBT_MAIL_FROM);
  assert.equal(sbtMailFrom(undefined), SBT_MAIL_FROM);
  assert.equal(sbtMailFrom("JPYCツカエルMAP <notify@example.com>"), "JPYCツカエルMAP <notify@example.com>");
});

test("test mail is a short Japanese note and has no secrets", () => {
  const mail = sbtTestMail();
  assert.equal(mail.subject, "【JPYCツカエルMAP】記念SBTのメール通知テスト");
  assert.match(mail.text, /JPYCツカエルMAP の記念SBTのメール通知がつながりました/);
  assert.equal(mail.text.includes("RESEND"), false);
  assert.equal(mail.text.includes("@"), false);
  assert.equal(JSON.stringify(mail).includes("re_"), false);
});

test("claim mail names the upper tiers in order", () => {
  const mail = sbtClaimMail({ tiers: ["rainbow", "platinum", "diamond", "nope"], stamps: 31, nick: "", xh: "", address: A, at: "2026-12-17T00:00:00Z" });
  assert.equal(mail.subject, "【JPYCツカエルMAP】記念SBTの申請が届きました（プラチナ・ダイヤモンド・レインボー）");
  assert.match(mail.text, /申請された階級：プラチナ、ダイヤモンド、レインボー/);
  assert.match(mail.text, /ツカエタ数：31/);
  for (const t of ["platinum", "diamond", "rainbow"]) assert.equal(mail.text.includes(t), false);
});
