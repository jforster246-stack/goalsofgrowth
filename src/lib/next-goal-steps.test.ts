import { test } from "node:test";
import { deepStrictEqual } from "node:assert";
import { nextGoalSteps } from "./next-goal-steps";

test("goal containers show the next three unfinished steps in saved order", () => {
  const steps = [
    { id: "done", done: true },
    { id: "one", done: false },
    { id: "two", done: false },
    { id: "three", done: false },
    { id: "four", done: false },
  ];
  deepStrictEqual(nextGoalSteps(steps).map((step) => step.id), ["one", "two", "three"]);
});

test("goals with fewer than three unfinished steps show only those remaining", () => {
  deepStrictEqual(nextGoalSteps([{ id: "done", done: true }, { id: "last", done: false }]), [{ id: "last", done: false }]);
  deepStrictEqual(nextGoalSteps([]), []);
});