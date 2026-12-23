import { dailyPick } from "./daily-pick";

/** Any unfinished step in the pillar can be today's nudge, regardless of order. */
export function dailyPillarStep<T extends { id: string; done: boolean }>(
  steps: readonly T[],
  today: string,
): T | null {
  return dailyPick(steps.filter((step) => !step.done), today, (step) => step.id, 1)[0] ?? null;
}