import { test } from "node:test";
import { deepStrictEqual } from "node:assert";
import { bucketListGroups, bucketListSections, filterBucketListItems } from "./bucket-list-groups";

test("ticking a bucket list item moves it out of active items into completed items", () => {
  const items = [{ id: "first", done: false }, { id: "second", done: false }];
  items[0] = { id: "first", done: true };
  const groups = bucketListGroups(items);
  deepStrictEqual(groups.active.map((item) => item.id), ["second"]);
  deepStrictEqual(groups.completed.map((item) => item.id), ["first"]);
});

test("unticking returns the item to its original position in the active list", () => {
  const items = [{ id: "first", done: false }, { id: "second", done: true }, { id: "third", done: false }];
  items[1] = { id: "second", done: false };
  const groups = bucketListGroups(items);
  deepStrictEqual(groups.active.map((item) => item.id), ["first", "second", "third"]);
  deepStrictEqual(groups.completed, []);
});

test("search matches titles without regard to capitalisation and includes completed items", () => {
  const items = [
    { id: "active", title: "Visit the Botanic Gardens", done: false },
    { id: "done", title: "Try a new café", done: true },
    { id: "other", title: "Learn pottery", done: false },
  ];
  deepStrictEqual(filterBucketListItems(items, "CAFÉ").map((item) => item.id), ["done"]);
  deepStrictEqual(filterBucketListItems(items, "botanic").map((item) => item.id), ["active"]);
});

test("blank search keeps every item in its saved order", () => {
  const items = [{ title: "First" }, { title: "Second" }];
  deepStrictEqual(filterBucketListItems(items, "   "), items);
});

test("a pinned bucket list item leads the page and the rest keep their saved order", () => {
  const items = [
    { id: "first", done: false, pinned_at: null },
    { id: "pinned", done: false, pinned_at: "2026-03-09T12:00:00Z" },
    { id: "third", done: false, pinned_at: null },
  ];
  const sections = bucketListSections(items);
  deepStrictEqual(sections.pinned.map((item) => item.id), ["pinned"]);
  deepStrictEqual(sections.active.map((item) => item.id), ["first", "third"]);
});

test("Watch Inside Out 2 moves under Done even when it is pinned", () => {
  const items = [
    { id: "open", done: false, pinned_at: null },
    { id: "watched", done: true, pinned_at: "2026-03-09T12:00:00Z" },
  ];
  const sections = bucketListSections(items);
  deepStrictEqual(sections.pinned, []);
  deepStrictEqual(sections.active.map((item) => item.id), ["open"]);
  deepStrictEqual(sections.completed.map((item) => item.id), ["watched"]);
});

test("a pin keeps its item at the top however old the pin is", () => {
  const items = [
    { id: "first", done: false, pinned_at: null },
    { id: "stale", done: false, pinned_at: "2026-03-01T12:00:00Z" },
  ];
  const sections = bucketListSections(items);
  deepStrictEqual(sections.pinned.map((item) => item.id), ["stale"]);
  deepStrictEqual(sections.active.map((item) => item.id), ["first"]);
});

test("the most recently pinned item leads when several are pinned", () => {
  const items = [
    { id: "older", done: false, pinned_at: "2026-03-05T12:00:00Z" },
    { id: "newest", done: false, pinned_at: "2026-03-09T18:00:00Z" },
    { id: "plain", done: false, pinned_at: null },
  ];
  deepStrictEqual(
    bucketListSections(items).pinned.map((item) => item.id),
    ["newest", "older"],
  );
});
