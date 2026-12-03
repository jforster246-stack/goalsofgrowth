/**
 * Brain dump ordering.
 *
 * A row's `position` is its place on screen: 0 is the very top of the list, and
 * the top of the list is the most recent idea. New ideas are added at the top,
 * so everything else drifts downwards as it gets older.
 */

export type BrainDumpOrdered = { position: number };

/** Render order for the page: the lowest position (the newest idea) comes first. */
export function sortBrainDump<T extends BrainDumpOrdered>(rows: T[]): T[] {
  return [...rows].sort((a, b) => a.position - b.position);
}

/**
 * Place a new row before display row `index`. `0` puts it at the very top,
 * which is where a freshly added idea belongs.
 */
export function insertBrainDumpAt<T extends BrainDumpOrdered>(
  rows: T[],
  index: number,
  item: T,
): T[] {
  const at = Math.max(0, Math.min(index, rows.length));
  return [...rows.slice(0, at), item, ...rows.slice(at)];
}
