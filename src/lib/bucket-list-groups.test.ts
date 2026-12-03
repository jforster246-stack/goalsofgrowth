import { test } from "node:test";
import { deepStrictEqual } from "node:assert";
import { bucketListGroups, filterBucketListItems } from "./bucket-list-groups";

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
