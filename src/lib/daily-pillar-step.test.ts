import { test } from "node:test";
import { deepStrictEqual, strictEqual } from "node:assert";
import { dailyPillarStep } from "./daily-pillar-step";

const steps = [
  { id: "first", goalId: "a", done: false },
  { id: "later", goalId: "a", done: false },
  { id: "another-goal", goalId: "b", done: false },
  { id: "completed", goalId: "b", done: true },
];

test("Home nudges can show any unfinished step, not just the first in each goal", () => {
  const picked = new Set<string>();
  for (let day = 1; day <= 31; day++) {
    const step = dailyPillarStep(steps, `2026-12-${String(day).padStart(2, "0")}`);
    if (step) picked.add(step.id);
  }
  deepStrictEqual([...picked].sort(), ["another-goal", "first", "later"]);
});

test("Home's step stays the same all day even if the saved order changes", () => {
  deepStrictEqual(
    dailyPillarStep(steps, "2026-12-23"),
    dailyPillarStep([...steps].reverse(), "2026-12-23"),
  );
});

test("completed steps never appear as nudges", () => {
  strictEqual(dailyPillarStep([], "2026-12-23"), null);
  strictEqual(dailyPillarStep([{ id: "done", done: true }], "2026-12-23"), null);
  strictEqual(dailyPillarStep([{ id: "done", done: true }, { id: "left", done: false }], "2026-12-23")?.id, "left");
});