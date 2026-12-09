/** The goal a step sits on, and the pillar that goal belongs to. */
export type StepOwner = {
  goalId: string;
  goalTitle: string;
  pillarTitle: string;
};

/**
 * Builds a lookup naming the goal a step sits on and the pillar above it.
 * Goals for the year sit under a pillar, so a step on one of those names both;
 * a step sitting directly on a pillar names the pillar for both.
 */
export function makeStepOwner(
  goals: { id: string; title: string }[],
  pillarTitle: string,
): (goalId: string) => StepOwner {
  const titleOf = new Map(goals.map((goal) => [goal.id, goal.title] as const));
  return (goalId) => ({
    goalId,
    goalTitle: titleOf.get(goalId) ?? pillarTitle,
    pillarTitle,
  });
}
