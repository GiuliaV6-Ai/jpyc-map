import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (name) => readFileSync(new URL("./" + name, import.meta.url), "utf8");

function shell(src) {
  const m = src.match(/const SHELL = \[([\s\S]*?)\];/);
  assert.ok(m, "sw.js SHELL");
  return [...m[1].matchAll(/"(\.\/[^"]*)"/g)].map(x => x[1]);
}
function versions(src, file) {
  const re = new RegExp(file.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\?v=(\\d+)", "g");
  return [...src.matchAll(re)].map(m => m[1]);
}

test("sw.js CACHE generation matches index.html app and styles ?v=", () => {
  const sw = read("sw.js");
  const html = read("index.html");
  const cache = sw.match(/const CACHE = "jpyc-map-v(\d+)"/);
  assert.ok(cache, "CACHE constant jpyc-map-vN");
  const style = html.match(/href="styles\.css\?v=(\d+)"/);
  const app = html.match(/src="app\.js\?v=(\d+)"/);
  assert.ok(style, "index.html styles.css?v=");
  assert.ok(app, "index.html app.js?v=");
  assert.equal(style[1], app[1], "styles.css and app.js ?v= stay on the same generation");
  assert.equal(cache[1], style[1], "CACHE jpyc-map-vN matches styles.css?v=N");
  assert.equal(cache[1], app[1], "CACHE jpyc-map-vN matches app.js?v=N");
});

test("sw.js precache ?v= strings match index.html and the scripts it loads", () => {
  const sw = read("sw.js");
  const html = read("index.html");
  const app = read("app.js");
  const i18n = read("i18n.js");
  const page = [html, app, i18n];
  const items = shell(sw);
  for (const item of items) {
    const rel = item.slice(2);
    if (!rel || rel === "index.html") continue;
    const q = rel.match(/^(.*)\?v=(\d+)$/);
    if (!q) {
      for (const src of page) assert.equal(src.includes(rel + "?v="), false, rel + " is precached without ?v= but the page adds one");
      continue;
    }
    const file = q[1];
    const ver = q[2];
    const seen = page.flatMap(src => versions(src, file));
    assert.ok(seen.length, rel + " is precached but the page never requests that ?v=");
    for (const got of seen) assert.equal(got, ver, file);
  }
  for (const m of html.matchAll(/(?:href|src)="([^"]+\?v=\d+)"/g)) {
    const rel = m[1].replace(/^\.\//, "");
    if (/^https?:/i.test(rel)) continue;
    assert.ok(items.includes("./" + rel), "index.html " + rel + " is missing from sw.js SHELL");
  }
});
