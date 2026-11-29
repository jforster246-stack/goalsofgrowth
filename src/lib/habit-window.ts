/** How many days the full habit tracker shows at once. */
export const TRACKER_WINDOW_DAYS = 15;

/**
 * `days` consecutive YYYY-MM-DD dates, oldest first, ending at
 * `today - offset * days`. With offset 0 the window ends at `today`, so the
 * last column is always the current day and earlier windows page backwards.
 */
export function habitWindowDates(
  today: string,
  offset: number,
  days: number = TRACKER_WINDOW_DAYS,
): string[] {
  const [y, m, d] = today.split("-").map(Number) as [number, number, number];
  const end = Date.UTC(y, m - 1, d) - offset * days * 86_400_000;
  return Array.from({ length: days }, (_, i) =>
    new Date(end - (days - 1 - i) * 86_400_000).toISOString().slice(0, 10),
  );
}
