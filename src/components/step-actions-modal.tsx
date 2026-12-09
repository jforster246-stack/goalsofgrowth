import { useState } from "react";
import { ArrowRight, Check, Repeat, Trash2, X } from "lucide-react";

/**
 * Tapping a step (on Home or the goal page) opens this: rename, complete,
 * turn it into a habit, or delete. When opened from Home, `onGoToGoal` is
 * passed so the primary action jumps to the goal instead of saving a rename.
 * `goalName` and `pillarName` name where the step sits, so it never reads
 * as a step floating on its own.
 */
export function StepActionsModal({
  title,
  done,
  goalName,
  pillarName,
  onClose,
  onRename,
  onToggle,
  onDelete,
  onAddAsHabit,
  onGoToGoal,
}: {
  title: string;
  done: boolean;
  /** The goal this step sits on. */
  goalName?: string | undefined;
  /** The pillar that goal belongs to, shown as a tag. */
  pillarName?: string | undefined;
  onClose: () => void;
  onRename: (title: string) => void;
  onToggle: () => void;
  onDelete: () => void;
  onAddAsHabit: (name: string) => void;
  onGoToGoal?: () => void;
}) {
  const [name, setName] = useState(title);
  const trimmed = name.trim();

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 sm:items-center"
      onMouseDown={(e) => {
        // Clicking the dimmed area around the card closes it; clicking inside
        // the card, or dragging text out of it, does not.
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-t-3xl bg-background p-6 shadow-xl [animation:rise_0.25s_both] sm:rounded-3xl">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl leading-none text-black">Step</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-9 place-items-center rounded-full text-black/50 transition-colors hover:bg-black/5 hover:text-black"
          >
            <X className="size-5" />
          </button>
        </div>

        {(goalName || pillarName) && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {goalName && (
              <p className="font-heading text-sm leading-none text-black/60">{goalName}</p>
            )}
            {pillarName && pillarName !== goalName && (
              <span className="rounded-full bg-black/5 px-2.5 py-1 font-heading text-[10px] tracking-[0.08em] text-black/70">
                {pillarName}
              </span>
            )}
          </div>
        )}

        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={240}
          aria-label="Step title"
          className="mt-5 w-full rounded-2xl bg-black/5 px-4 py-3 font-display text-base leading-tight focus:outline-none focus:ring-1 focus:ring-olive/40"
        />

        <div className="mt-4 space-y-2">
          {onGoToGoal ? (
            <button
              type="button"
              onClick={() => {
                onGoToGoal();
                onClose();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-olive py-3.5 font-heading text-sm text-white transition-colors hover:bg-olive/90"
            >
              Go to this goal
              <ArrowRight className="size-5" strokeWidth={2} />
            </button>
          ) : (
            <button
              type="button"
              disabled={!trimmed || trimmed === title}
              onClick={() => {
                onRename(trimmed);
                onClose();
              }}
              className="w-full rounded-2xl bg-olive py-3.5 font-heading text-sm text-white transition-colors hover:bg-olive/90 disabled:opacity-40"
            >
              Save changes
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onToggle();
                onClose();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sage/60 py-3.5 font-heading text-sm text-white transition-colors hover:bg-sage/80"
            >
              <Check className="size-5" strokeWidth={2} />
              {done ? "Mark not done" : "Mark as done"}
            </button>

            <button
              type="button"
              onClick={() => onAddAsHabit(trimmed || title)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-black/5 py-3.5 font-heading text-sm text-black/70 transition-colors hover:bg-black/10"
            >
              <Repeat className="size-5" strokeWidth={2} />
              Add this as a habit
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onDelete();
              onClose();
            }}
            className="flex w-full items-center justify-center gap-2 py-2 font-heading text-sm text-clay-deep transition-opacity hover:opacity-70"
          >
            <Trash2 className="size-4" strokeWidth={2} />
            Delete step
          </button>
        </div>
      </div>
    </div>
  );
}
