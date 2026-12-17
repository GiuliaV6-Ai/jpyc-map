import { test } from "node:test";
import assert from "node:assert/strict";
import { countIsReady } from "./count-ready.js";

test("the shop count stays hidden until the first authoritative snapshot", () => {
  assert.equal(countIsReady({ remotePending: true, authoritative: false, offline: false, timedOut: false }), false);
  assert.equal(countIsReady({ remotePending: true, authoritative: true, offline: false, timedOut: false }), true);
});

test("offline and a slow connection fall back to the saved count", () => {
  assert.equal(countIsReady({ remotePending: true, authoritative: false, offline: true, timedOut: false }), true);
  assert.equal(countIsReady({ remotePending: true, authoritative: false, offline: false, timedOut: true }), true);
});

test("local and demo mode show a count immediately", () => {
  assert.equal(countIsReady({ remotePending: false, authoritative: false, offline: false, timedOut: false }), true);
});
