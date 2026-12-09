import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { accentOf, goalProgress } from "@/components/goal-ui";
import {
  GoalCardActions,
  MoonPhase,
  StepActionButtons,
  YearGoalList,
  type HomeGoal,
} from "@/components/home-cards";
import { cn } from "@/lib/utils";

/**
 * A yearly pillar as an accordion row. The header keeps the pillar's moon and
 * progress; opening it drops down that pillar's goals for the year, plus the
 * next step and the card's own controls so nothing is lost from the card.
 */
export function PillarAccordion({
  goal,
  dragHandle,
  onOpen,
  onOpenGoal,
  onFocus,
  onComplete,
  onAdd,
  onAddWin,
  onArchive,
}: {
  goal: HomeGoal;
  dragHandle?: ReactNode;
  onOpen?: () => void;
  onOpenGoal?: ((id: string) => void) | undefined;
  onFocus?: () => void;
  onComplete?: () => void;
  onAdd?: () => void;
  onAddWin?: () => void;
  onArchive?: () => void;
}) {
  const accent = accentOf(goal);
  const progress = goalProgress(goal);
  const hasSteps = goal.steps.length > 0;
  const complete = progress.complete;
  const goals = goal.yearGoals ?? [];

  const stepText = complete
    ? "Every step is done - nice work."
    : hasSteps
      ? (progress.nextStep?.title ?? "Every step is done - nice work.")
      : "Break down this pillar into manageable tasks";

  return (
    <div className="relative">
      {dragHandle}
      <AccordionPrimitive.Root type="single" collapsible defaultValue={goal.id}>
        <AccordionPrimitive.Item
          value={goal.id}
          className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5"
        >
          <AccordionPrimitive.Header>
            <AccordionPrimitive.Trigger
              className={cn(
                "group/pillar flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left transition-colors hover:bg-black/[0.02]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/25",
                dragHandle && "pl-11",
              )}
            >
              <MoonPhase
                pct={progress.pct}
                className={cn("size-8 shrink-0", accent.text)}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-heading text-[13px] leading-snug text-[#201b2f] modern:font-display modern:text-base">
                  {goal.title}
                </span>
                <span className="mt-0.5 block truncate font-heading text-[10px] tracking-[0.12em] text-[#928e9d]">
                  {hasSteps
                    ? `${progress.pct}% · ${progress.done} of ${progress.total} steps`
                    : "No steps yet"}
                  {goals.length > 0 ? ` · ${goals.length} goals` : ""}
                </span>
              </span>
              <ChevronDown
                className="size-4 shrink-0 text-black/35 transition-transform duration-200 group-data-[state=open]/pillar:rotate-180"
                aria-hidden
              />
            </AccordionPrimitive.Trigger>
          </AccordionPrimitive.Header>

          <AccordionPrimitive.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
            <div className="px-4 pb-4">
              {goals.length > 0 && (
                <>
                  <p className="border-t border-black/5 pt-3 font-heading text-[10px] tracking-[0.12em] text-[#928e9d]">
                    Goals for the year
                  </p>
                  <YearGoalList
                    goals={goals}
                    accent={accent}
                    columns={2}
                    onOpenGoal={onOpenGoal}
                    className="mt-2"
                  />
                </>
              )}

              <div className="mt-4 border-t border-black/5 pt-3">
                <p className="font-heading text-[11px] tracking-[0.12em] text-[#928e9d]">
                  {complete ? "Complete" : "Next step"}
                </p>
                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#201b2f]">
                  {stepText}
                </p>
                <div className="mt-3">
                  {complete || !hasSteps ? (
                    <GoalCardActions
                      variant="modern"
                      accent={accent}
                      complete={complete}
                      onAdd={onAdd}
                      onAddWin={onAddWin}
                      onArchive={onArchive}
                    />
                  ) : (
                    <StepActionButtons
                      variant="modern"
                      accent={accent}
                      onFocus={onFocus}
                      onComplete={onComplete}
                    />
                  )}
                </div>
              </div>

              {onOpen && (
                <button
                  type="button"
                  onClick={onOpen}
                  className="mt-3 w-full text-right font-heading text-[10px] tracking-[0.12em] text-olive transition-opacity hover:opacity-60"
                >
                  Open pillar
                </button>
              )}
            </div>
          </AccordionPrimitive.Content>
        </AccordionPrimitive.Item>
      </AccordionPrimitive.Root>
    </div>
  );
}
