import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import { MoonPhase } from "@/components/moon-phase";
import type { HomeGoal } from "@/components/home-cards";
import { accentOf } from "@/components/goal-ui";
import { nextGoalSteps } from "@/lib/next-goal-steps";
import { cn } from "@/lib/utils";

/**
 * A pillar's goals for the year as habit-style containers: each row shows the
 * goal and how many of its steps are ticked, and expands to the next three.
 * `columns` keeps the rows one-per-line inside a narrow card.
 */
export function YearGoalContainers({
  goals,
  accent,
  columns = 2,
  onOpenGoal,
}: {
  goals: NonNullable<HomeGoal["yearGoals"]>;
  accent: ReturnType<typeof accentOf>;
  /** How many rows sit side by side at wider widths. */
  columns?: 1 | 2;
  onOpenGoal?: ((id: string) => void) | undefined;
}) {
  return (
    <AccordionPrimitive.Root
      type="multiple"
      className={cn("mt-3 grid items-start gap-3", columns === 2 && "sm:grid-cols-2")}
    >
      {goals.map((goal) => {
        const steps = nextGoalSteps(goal.steps ?? []);
        return (
          <AccordionPrimitive.Item
            key={goal.id}
            value={goal.id}
            data-testid={`year-goal-${goal.id}`}
            className="min-w-0 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-border"
          >
            <AccordionPrimitive.Header>
              <AccordionPrimitive.Trigger className="group/year-goal flex w-full items-center gap-3 py-2.5 pl-3 pr-2.5 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl", accent.surface)}>
                  <MoonPhase
                    pct={goal.total ? Math.round((goal.done / goal.total) * 100) : 0}
                    className={cn("size-7", accent.text)}
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-heading text-sm leading-snug text-foreground">
                    {goal.title}
                  </span>
                  {goal.total > 0 && (
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {goal.done} of {goal.total} steps
                    </span>
                  )}
                </span>
                <ChevronDown
                  aria-hidden
                  className="size-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]/year-goal:rotate-180"
                />
              </AccordionPrimitive.Trigger>
            </AccordionPrimitive.Header>
            <AccordionPrimitive.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
              <div className="mx-3 border-t border-border pb-3 pt-3">
                {goal.total > 0 && (
                  <>
                    <p className="text-xs font-medium text-muted-foreground">Next steps</p>
                    {steps.length > 0 ? (
                      <ol className="mt-2 space-y-2">
                        {steps.map((step, index) => (
                          <li key={step.id} className="flex gap-2 text-sm leading-relaxed text-foreground">
                            <span aria-hidden className="shrink-0 text-muted-foreground">
                              {index + 1}.
                            </span>
                            <span>{step.title}</span>
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <p className="mt-2 text-sm italic leading-relaxed text-muted-foreground">
                        Every step is done — nice work.
                      </p>
                    )}
                  </>
                )}
                {onOpenGoal && (
                  <button
                    type="button"
                    onClick={() => onOpenGoal(goal.id)}
                    className="mt-3 rounded-lg px-2 py-1.5 text-sm font-medium text-primary hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Open goal
                  </button>
                )}
              </div>
            </AccordionPrimitive.Content>
          </AccordionPrimitive.Item>
        );
      })}
    </AccordionPrimitive.Root>
  );
}
