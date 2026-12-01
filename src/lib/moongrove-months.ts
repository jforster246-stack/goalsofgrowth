/** Group saved achievement dates without inventing dates for older goals. */
export function moongroveMonths<T>(items: T[], dateOf: (item: T) => string | null) {
  const groups = new Map<string, T[]>();
  for (const item of [...items].sort((a, b) => (dateOf(b) ?? "").localeCompare(dateOf(a) ?? ""))) {
    const date = dateOf(item);
    const key = date?.slice(0, 7) ?? "undated";
    const group = groups.get(key) ?? [];
    group.push(item);
    groups.set(key, group);
  }
  return [...groups].sort(([a], [b]) => a === "undated" ? 1 : b === "undated" ? -1 : b.localeCompare(a)).map(([key, entries]) => ({
    key,
    label: key === "undated" ? "Earlier achievements" : new Date(`${key}-01T00:00:00`).toLocaleDateString("en", { month: "long", year: "numeric" }),
    entries,
  }));
}