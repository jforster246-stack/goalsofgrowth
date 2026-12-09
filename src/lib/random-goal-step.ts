/** Pick a goal evenly first, then one of its unfinished steps evenly. */
export function randomGoalStep<T extends { goalId: string; done: boolean }>(
  steps: readonly T[],
  random: () => number = Math.random,
): T | null {
  const byGoal = new Map<string, T[]>();
  for (const step of steps) {
    if (step.done) continue;
    const group = byGoal.get(step.goalId) ?? [];
    group.push(step);
    byGoal.set(step.goalId, group);
  }
  const groups = [...byGoal.values()];
  if (!groups.length) return null;
  const group = groups[Math.floor(random() * groups.length)];
  if (!group?.length) return null;
  return group[Math.floor(random() * group.length)] ?? null;
}