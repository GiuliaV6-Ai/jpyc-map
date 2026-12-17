import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { categoryViews, normCat } from "./cat.js";

const text = html => html.replace(/<[^>]+>/g, "");

test("a raw category that maps to a normalized label is identical in the top pill and the detail body", () => {
  const raw = "物販";
  assert.equal(normCat(raw), "小売・ショップ");
  assert.notEqual(raw, normCat(raw));
  const view = categoryViews(raw);
  assert.equal(view.label, "小売・ショップ");
  assert.equal(text(view.pill), view.label);
  assert.equal(text(view.body), "カテゴリ：" + view.label);
  assert.equal(text(view.pill), text(view.body).replace(/^カテゴリ：/, ""));
  assert.equal(text(view.pill).includes("その他"), false);
  assert.equal(text(view.body).includes("その他"), false);
});

test("an unknown category falls back to the same label in the pill and the body", () => {
  const view = categoryViews("未分類の例");
  assert.equal(view.label, "その他");
  assert.equal(text(view.pill), text(view.body).replace(/^カテゴリ：/, ""));
});

test("a canonical category is left unchanged", () => {
  assert.equal(normCat(" カフェ・バー "), "カフェ・バー");
  assert.equal(categoryViews("サービス").label, "サービス");
});

test("the map popup draws the header pill and the detail body from the same categoryViews result", () => {
  const app = readFileSync(new URL("./app.js", import.meta.url), "utf8");
  const start = app.indexOf("function popHtml");
  const end = app.indexOf("function schedWin");
  assert.ok(start > 0 && end > start);
  const fn = app.slice(start, end);
  assert.match(fn, /const cv=categoryViews\(s\.cat\)/);
  assert.match(fn, /\$\{cv\.pill\}/);
  assert.match(fn, /\$\{cv\.body\}/);
});
