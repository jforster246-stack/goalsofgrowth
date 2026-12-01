import { test } from "node:test";
import { strictEqual } from "node:assert";
import { isPinActive } from "./bucket-pin";

test("pin stays active within a week and ends after", () => {
  const now = new Date("2026-12-08T10:00:00Z");
  strictEqual(isPinActive("2026-12-02T10:00:00Z", now), true);
  strictEqual(isPinActive("2026-12-01T09:00:00Z", now), false);
  strictEqual(isPinActive(null, now), false);
});
