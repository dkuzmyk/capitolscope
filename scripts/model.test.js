import test from "node:test";
import assert from "node:assert/strict";
import { activity, profile, gain, mid, lag } from "../model.js";
const t = {
  side: "Buy",
  date: "2026-02-02",
  trade: "2026-01-31",
  ticker: "A",
  entry: 100,
  last: 125,
  low: 1000,
  high: 15000,
};
test("dates, price changes and dollar midpoint", () => {
  assert.equal(mid(t), 8000);
  assert.equal(lag(t), 2);
  assert.equal(gain(t), 25);
  assert.equal(gain({ ...t, entry: null }), null);
});
test("ranking removes duplicate signals, missing prices and sells", () => {
  const p = profile([
    t,
    t,
    { ...t, ticker: "B", side: "Sell" },
    { ...t, ticker: "C", last: null },
  ]);
  assert.equal(p.n, 1);
  assert.equal(p.score, null);
  const full = profile(
    Array.from({ length: 10 }, (_, ticker) => ({ ...t, ticker })),
  );
  assert.equal(full.score, 75);
  assert.equal(full.win, 100);
});
test("14-day rolling window", () =>
  assert.deepEqual(
    activity([t], Date.parse("2026-02-16"), 2).map((x) => x.Buy),
    [1, 0],
  ));
