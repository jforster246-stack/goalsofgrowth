import { test } from "node:test";
import { deepStrictEqual } from "node:assert";
import { groupHabits, habitDisplayOrder } from "./habit-groups";

const habits = [
  { id: "walk", time_of_day: "evening", area: "health" },
  { id: "read", time_of_day: "morning", area: "mind" },
  { id: "tidy", time_of_day: "afternoon", area: null },
];

test("time grouping keeps morning, afternoon and evening in order", () => {
  deepStrictEqual(groupHabits(habits, "time").map((g) => [g.key, g.habits.map((h) => h.id)]), [
    ["morning", ["read"]], ["afternoon", ["tidy"]], ["evening", ["walk"]],
  ]);
});

test("category grouping uses each habit's saved area and keeps uncategorised habits", () => {
  deepStrictEqual(groupHabits(habits, "category").map((g) => [g.key, g.habits.map((h) => h.id)]), [
    ["health", ["walk"]], ["mind", ["read"]], ["other", ["tidy"]],
  ]);
});

test("time filter shows only the chosen time of day", () => {
  deepStrictEqual(groupHabits(habits, "time", "evening").flatMap((g) => g.habits.map((h) => h.id)), ["walk"]);
});

test("category filter shows only the chosen area", () => {
  deepStrictEqual(groupHabits(habits, "category", "mind").flatMap((g) => g.habits.map((h) => h.id)), ["read"]);
});

test("an empty category returns no habits", () => {
  deepStrictEqual(groupHabits(habits, "category", "work"), []);
});

test("ticking a habit off does not change the order of the list", () => {
  const before = [
    { id: "walk", done: false, days: 3 },
    { id: "read", done: false, days: 1 },
    { id: "tidy", done: false, days: 2 },
  ];
  const after = before.map((h) => (h.id === "read" ? { ...h, done: true, days: 9 } : h));
  deepStrictEqual(habitDisplayOrder(after).map((h) => h.id), ["walk", "read", "tidy"]);
});