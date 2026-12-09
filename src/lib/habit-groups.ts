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
 * Full tracker rows stay in saved order, even when a day is ticked off.
 */
export function habitDisplayOrder<T>(habits: readonly T[]): T[] {
  return [...habits];
}

/** Daily lists tuck completed habits under Done without changing saved order. */
export function habitListSections<T extends { done: boolean }>(habits: readonly T[]) {
  return {
    active: habits.filter((habit) => !habit.done),
    completed: habits.filter((habit) => habit.done),
  };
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