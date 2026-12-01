/** A pinned bucket list item shows on the home page for 7 days from when it was pinned. */
export const PIN_DAYS = 7;

export function isPinActive(pinnedAt: string | null | undefined, now: Date = new Date()): boolean {
  if (!pinnedAt) return false;
  const t = new Date(pinnedAt).getTime();
  if (Number.isNaN(t)) return false;
  return now.getTime() - t < PIN_DAYS * 24 * 60 * 60 * 1000;
}
