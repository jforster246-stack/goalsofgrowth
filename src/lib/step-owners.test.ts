import { test } from "node:test";
import { deepStrictEqual } from "node:assert";
import { makeStepOwner } from "./step-owners";

const goals = [
  { id: "pillar", title: "Self-Trust" },
  { id: "year-goal", title: "Make small decisions without asking for reassurance" },
];

test("a step on a goal for the year names that goal and its pillar", () => {
  const ownerOf = makeStepOwner(goals, "Self-Trust");
  deepStrictEqual(ownerOf("year-goal"), {
    goalId: "year-goal",
    goalTitle: "Make small decisions without asking for reassurance",
    pillarTitle: "Self-Trust",
  });
});

test("a step sitting directly on the pillar names the pillar for both", () => {
  const ownerOf = makeStepOwner(goals, "Self-Trust");
  deepStrictEqual(ownerOf("pillar"), {
    goalId: "pillar",
    goalTitle: "Self-Trust",
    pillarTitle: "Self-Trust",
  });
});

test("a step whose goal is missing from the list still names the pillar", () => {
  const ownerOf = makeStepOwner(goals, "Self-Trust");
  deepStrictEqual(ownerOf("unknown").goalTitle, "Self-Trust");
});
