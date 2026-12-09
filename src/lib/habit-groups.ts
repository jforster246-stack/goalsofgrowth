import { HABIT_AREAS } from "./habit-areas";

export type HabitGrouping = "time" | "category";
export const HABIT_TIMES = [
  { key: "morning", label: "Morning" },
  { key: "afternoon", label: "Afternoon" },
  { key: "evening", label: "Evening" },
] as const;

export function habitGroupOptions(grouping: HabitGrouping) {
  return [...(grouping === "time" ? HABIT_TIMES : HABIT_AREAS), { key: "other", label: "Other" }];
}

/**
 * The order habits are shown in: the order they were saved in. Ticking one off
 * never moves it, so a habit stays put while you work down the list.
 */
export function habitDisplayOrder<T>(habits: readonly T[]): T[] {
  return [...habits];
}

export function groupHabits<T extends { time_of_day?: string | null; area?: string | null }>(
  habits: T[],
  grouping: HabitGrouping,
  filter = "all",
) {
  const options = habitGroupOptions(grouping);
  const known = new Set(options.filter((o) => o.key !== "other").map((o) => o.key));
  return options
    .filter((option) => filter === "all" || filter === option.key)
    .map((option) => ({
      ...option,
      habits: habits.filter((habit) => {
        const value = grouping === "time" ? habit.time_of_day : habit.area;
        return option.key === "other" ? !value || !known.has(value) : value === option.key;
      }),
    }))
    .filter((group) => group.habits.length > 0);
}