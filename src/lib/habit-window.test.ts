import { test } from "node:test";
import { deepStrictEqual } from "node:assert";
import { habitWindowDates, TRACKER_WINDOW_DAYS } from "./habit-window";

test("the tracker window is 15 days long", () => {
  deepStrictEqual(TRACKER_WINDOW_DAYS, 15);
  deepStrictEqual(habitWindowDates("2026-11-30", 0).length, 15);
});

test("the first window ends at today", () => {
  const dates = habitWindowDates("2026-11-30", 0);
  deepStrictEqual(dates[dates.length - 1], "2026-11-30");
  deepStrictEqual(dates[0], "2026-11-16");
});

test("the window runs oldest to newest", () => {
  const dates = habitWindowDates("2026-11-30", 0);
  deepStrictEqual(dates.slice(0, 3), ["2026-11-16", "2026-11-17", "2026-11-18"]);
});

test("paging back moves the whole window 15 days earlier", () => {
  const dates = habitWindowDates("2026-11-30", 1);
  deepStrictEqual(dates[0], "2026-11-01");
  deepStrictEqual(dates[dates.length - 1], "2026-11-15");
});

test("the window crosses month boundaries", () => {
  const dates = habitWindowDates("2026-03-05", 0);
  deepStrictEqual(dates[0], "2026-02-19");
  deepStrictEqual(dates[dates.length - 1], "2026-03-05");
});
