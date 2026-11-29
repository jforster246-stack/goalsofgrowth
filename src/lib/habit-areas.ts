/** Areas of life a habit can belong to. Stored as the key on habits.area. */
export const HABIT_AREAS = [
  { key: "health", label: "Health" },
  { key: "mind", label: "Mind" },
  { key: "home", label: "Home" },
  { key: "work", label: "Work" },
  { key: "creative", label: "Creative" },
  { key: "relationships", label: "Relationships" },
] as const;

export type HabitArea = (typeof HABIT_AREAS)[number]["key"];
export const HABIT_AREA_KEYS = HABIT_AREAS.map((a) => a.key) as [HabitArea, ...HabitArea[]];
