/** Preserve saved step order and preview only the next three unfinished steps. */
export function nextGoalSteps<T extends { done: boolean }>(steps: readonly T[]): T[] {
  return steps.filter((step) => !step.done).slice(0, 3);
}