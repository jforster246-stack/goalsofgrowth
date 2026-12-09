import { test } from "node:test";
import { strictEqual } from "node:assert";
import { randomGoalStep } from "./random-goal-step";

test("picks a random goal first, regardless of its number of steps", () => {
  const steps = [
    { id: "a1", goalId: "a", done: false },
    { id: "a2", goalId: "a", done: false },
    { id: "a3", goalId: "a", done: false },
    { id: "b1", goalId: "b", done: false },
  ];
  const values = [0.6, 0];
  strictEqual(randomGoalStep(steps, () => values.shift() ?? 0)?.id, "b1");
});

test("picks a random unfinished step within the chosen goal", () => {
  const values = [0, 0.9];
  strictEqual(randomGoalStep([
    { id: "done", goalId: "a", done: true },
    { id: "first", goalId: "a", done: false },
    { id: "last", goalId: "a", done: false },
    { id: "other-done", goalId: "b", done: true },
  ], () => values.shift() ?? 0)?.id, "last");
});

test("returns no pick when no unfinished steps remain", () => {
  strictEqual(randomGoalStep([]), null);
  strictEqual(randomGoalStep([{ goalId: "a", done: true }]), null);
});