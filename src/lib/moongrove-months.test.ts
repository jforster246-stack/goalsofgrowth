import { test } from "node:test";
import { deepStrictEqual } from "node:assert";
import { moongroveMonths } from "./moongrove-months";

test("wins and completed goals share monthly lists, newest first", () => {
  const items = [
    { id: "goal", date: "2026-11-02T12:00:00Z" },
    { id: "win", date: "2026-11-20" },
    { id: "december", date: "2026-12-01" },
    { id: "old", date: null },
  ];
  const groups = moongroveMonths(items, (item) => item.date);
  deepStrictEqual(groups.map((group) => group.key), ["2026-12", "2026-11", "undated"]);
  deepStrictEqual(groups[1]?.entries.map((item) => item.id), ["win", "goal"]);
  deepStrictEqual(groups[2]?.entries.map((item) => item.id), ["old"]);
});