import { ChevronRight } from "lucide-react";
import { type ReactNode } from "react";
import { accentOf, goalProgress } from "@/components/goal-ui";
import {
  CARD_LIFT,
  GoalCardActions,
  MoonPhase,
  StepActionButtons,
  cardClick,
  type HomeGoal,
} from "@/components/home-cards";
import { cn } from "@/lib/utils";
import { PillarIcon } from "@/components/pillar-icon";

/**
 * A yearly pillar as a full-width row: its moon and progress, the next step and
 * the card's own controls. The pillar's goals for the year are not listed here —
 * opening the row goes to the pillar, where they appear as containers.
 */
export function PillarRow({
  goal,
  dragHandle,
  onOpen,
  onFocus,
  onComplete,
  onAdd,
  onAddWin,
  onArchive,
}: {
  goal: HomeGoal;
  dragHandle?: ReactNode;
  onOpen?: () => void;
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

  const stepText = complete
    ? "Every step is done - nice work."
    : hasSteps
      ? (progress.nextStep?.title ?? "Every step is done - nice work.")
      : "Break down this pillar into manageable tasks";

  return (
    <div className="relative">
      {dragHandle}
      <div
        onClick={cardClick(onOpen)}
        className={cn(
          "overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5",
          onOpen && CARD_LIFT,
        )}
      >
        <button
          type="button"
          onClick={onOpen}
          className={cn(
            "flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-black/[0.02]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/25",
            dragHandle && "pl-11",
          )}
        >
          <MoonPhase pct={progress.pct} className={cn("size-8 shrink-0", accent.text)} />
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-2 font-heading text-[13px] leading-snug text-foreground modern:font-display modern:text-base">
              <PillarIcon title={goal.title} className="size-5 shrink-0" />
              <span className="truncate">{goal.title}</span>
            </span>
            <span className="mt-0.5 block truncate font-heading text-[10px] tracking-[0.12em] text-[#928e9d]">
              {hasSteps
                ? `${progress.pct}% · ${progress.done} of ${progress.total} steps`
                : "No steps yet"}
            </span>
          </span>
          <ChevronRight className="size-4 shrink-0 text-black/35" aria-hidden />
        </button>

        <div className="border-t border-black/5 px-4 pb-4 pt-3">
          <p className="font-heading text-[11px] tracking-[0.12em] text-[#928e9d]">
            {complete ? "Complete" : "Next step"}
          </p>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#201b2f]">{stepText}</p>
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
      </div>
    </div>
  );
}
