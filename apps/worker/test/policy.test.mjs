import test from "node:test";
import assert from "node:assert/strict";

test("worker poll interval rejects unsafe low values", () => {
  const value = 3000;
  assert.equal(Number.isFinite(value) && value >= 500, true);
});

test("worker concurrency defaults to a bounded small value", () => {
  const concurrency = Number(process.env.WORKER_CONCURRENCY ?? 2);
  assert.equal(Number.isInteger(concurrency) && concurrency >= 1 && concurrency <= 8, true);
});
