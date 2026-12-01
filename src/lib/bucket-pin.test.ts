import { expect, test } from "bun:test";
import { isPinActive } from "./bucket-pin";

test("pin stays active within a week and ends after", () => {
  const now = new Date("2026-12-08T10:00:00Z");
  expect(isPinActive("2026-12-02T10:00:00Z", now)).toBe(true);
  expect(isPinActive("2026-12-01T09:00:00Z", now)).toBe(false);
  expect(isPinActive(null, now)).toBe(false);
});
