import { test } from "node:test";
import { deepStrictEqual } from "node:assert";
import { insertBrainDumpAt, sortBrainDump } from "./brain-dump-order";

test("the most recent idea (position 0) sorts to the top of the list", () => {
  const rows = [
    { id: "oldest", position: 2 },
    { id: "newest", position: 0 },
    { id: "middle", position: 1 },
  ];
  deepStrictEqual(sortBrainDump(rows).map((r) => r.id), ["newest", "middle", "oldest"]);
});

test("a new idea added at the top lands above everything already there", () => {
  const rows = [
    { id: "newest", position: 0 },
    { id: "older", position: 1 },
  ];
  const next = insertBrainDumpAt(rows, 0, { id: "fresh", position: 0 });
  deepStrictEqual(next.map((r) => r.id), ["fresh", "newest", "older"]);
});

test("pressing Enter keeps the new line under the one being typed", () => {
  const rows = [
    { id: "top", position: 0 },
    { id: "bottom", position: 1 },
  ];
  const next = insertBrainDumpAt(rows, 1, { id: "continuation", position: 1 });
  deepStrictEqual(next.map((r) => r.id), ["top", "continuation", "bottom"]);
});

test("the original list is left untouched", () => {
  const rows = [{ id: "top", position: 0 }];
  insertBrainDumpAt(rows, 0, { id: "fresh", position: 0 });
  deepStrictEqual(rows.map((r) => r.id), ["top"]);
});
