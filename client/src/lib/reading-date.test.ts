import assert from "node:assert/strict";
import test from "node:test";
import { isEarlierLocalDay } from "./reading-date";

test("identifies yesterday's reading by the visitor's calendar day", () => {
  const afterMidnight = new Date(2026, 8, 27, 0, 30);
  assert.equal(isEarlierLocalDay("September 26, 2026", afterMidnight), true);
  assert.equal(isEarlierLocalDay("September 27, 2026", afterMidnight), false);
});

test("does not treat today's reading as old late in the day", () => {
  const lateEvening = new Date(2026, 8, 27, 23, 30);
  assert.equal(isEarlierLocalDay("September 27, 2026", lateEvening), false);
  assert.equal(isEarlierLocalDay("not a date", lateEvening), false);
});