import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Reorder, useDragControls } from "framer-motion";
import { GripVertical, LayoutGrid, List, Plus, Timer } from "lucide-react";
import { AppShell, useAppShell } from "@/components/app-shell";
import { GoalCard, GoalCardCompact } from "@/components/home-cards";
import { PillarAccordion } from "@/components/pillar-accordion";
import { GoalCompletePrompt, completeGoal, type CompletedGoal } from "@/components/goal-complete-prompt";
import {
  DIAMOND_PATH,
  accentOf,
  goalProgress,
  localToday,
  type GoalWithSteps,
} from "@/components/goal-ui";
import { useFocusTimerEnabled } from "@/lib/focus-timer";
import { GoalTally } from "@/components/goal-tally";
import { goalsQueryOptions } from "@/lib/goal-queries";
import {
  claimUnownedGoals,
  reorderGoals,
  setGoalArchived,
  toggleStep,
} from "@/lib/goals.functions";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";

export const Route = createFileRoute("/_authenticated/goals/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(goalsQueryOptions),
  head: () => ({
    meta: [
      { title: "Your yearly pillars - Moongrove" },
      {
        name: "description",
        content: "Every pillar you're growing, with its progress and the very next small step.",
      },
      { property: "og:title", content: "Your yearly pillars - Moongrove" },
      { property: "og:description", content: "Every pillar you're growing, with its progress and the very next small step." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  errorComponent: ({ error }) => (
    <div className="flex min-h-dvh items-center justify-center bg-background px-5">
      <div className="max-w-sm text-center">
        <h1 className="text-lg font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">{String(error)}</p>
      </div>
    </div>
  ),
  component: GoalsListPage,
});

type Goal = GoalWithSteps & { archived_at?: string | null };

/** Which way the goal cards are laid out — remembered between visits. */
type GoalsView = "list" | "grid";
const VIEW_KEY = "gog-goals-view";

function readView(): GoalsView {
  try {
    return localStorage.getItem(VIEW_KEY) === "grid" ? "grid" : "list";
  } catch {
    return "list";
  }
}

function GoalsListPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { data: goals } = useSuspenseQuery(goalsQueryOptions);
  const isMobile = useIsMobile();

  const [showCompleted, setShowCompleted] = useState(false);
  const [view, setView] = useState<GoalsView>(readView);
  const chooseView = (next: GoalsView) => {
    setView(next);
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      /* nothing to remember it on */
    }
  };

  // Adopt goals created before sign-in existed (no-op after the first account).
  const claimed = useRef(false);
  useEffect(() => {
    if (claimed.current) return;
    claimed.current = true;
    claimUnownedGoals()
      .then((r) => {
        if (r.claimed > 0) queryClient.invalidateQueries({ queryKey: ["goals"] });
      })
      .catch(() => {});
  }, [queryClient]);

  const active = useMemo(() => (goals as Goal[]).filter((g) => !g.archived_at), [goals]);
  const archived = (goals as Goal[]).filter((g) => g.archived_at);

  // Local, drag-reorderable copy of the active goals.
  const [order, setOrder] = useState<Goal[]>(active);
  useEffect(() => setOrder(active), [active]);

  const reorderMutation = useMutation({
    mutationFn: (orderedIds: string[]) => reorderGoals({ data: { orderedIds } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["goals"] }),
  });
  const handleReorder = (next: Goal[]) => {
    setOrder(next);
    reorderMutation.mutate(next.map((g) => g.id));
  };

  // Two small cards across a phone screen need the compact card; from tablet up
  // there is room for the full one.
  const compact = view === "grid" && isMobile;

  return (
    <AppShell title="Yearly Pillars" titleLeft hideSettings>
      {goals.length === 0 ? (
        <div className="mt-6 rounded-2xl bg-white p-8 text-center shadow-sm">
          <p className="font-heading text-base text-black">No pillars yet</p>
          <p className="mt-2 font-serif text-sm text-black/50">
            Tap the + button to create your first pillar.
          </p>
          <button
            type="button"
            onClick={() => navigate({ to: "/goals/new" })}
            className="mt-5 inline-flex items-center gap-1.5 rounded-2xl bg-olive px-5 py-2.5 font-heading text-sm text-white transition-colors hover:bg-olive/90"
          >
            <Plus className="size-4" strokeWidth={2} />
            New pillar
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-4 pb-4">
          <GoalTally />
          {/* The view toggle sits right above the cards it controls, so tapping
              it visibly changes the adjacent section. */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <h2 className="font-heading text-[11px] tracking-[0.12em] text-[#928e9d]">
              Your pillars
            </h2>
            <div
              role="group"
              aria-label="Choose how your pillars are shown"
              className="inline-flex items-center gap-1 rounded-full bg-card p-1 shadow-sm ring-1 ring-border"
            >
              {(
                [
                  { id: "list", label: "List", Icon: List },
                  { id: "grid", label: "Grid", Icon: LayoutGrid },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => chooseView(id)}
                  aria-pressed={view === id}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full px-3 py-1.5 font-heading text-[11px] tracking-wide transition-colors",
                    view === id
                      ? "bg-focus text-white"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon className="size-4" strokeWidth={2} />
                  {label}
                </button>
              ))}
            </div>
          </div>
          <Reorder.Group
            as="div"
            values={order}
            onReorder={handleReorder}
            className={
              view === "grid"
                ? "grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-3"
                : "grid grid-cols-1 gap-4"
            }
          >
            {order.map((goal) => (
              <DraggableGoalCard
                key={goal.id}
                goal={goal}
                compact={compact}
                accordion={view === "list"}
              />
            ))}
          </Reorder.Group>
          {active.length === 0 && (
            <p className="rounded-2xl bg-white/60 px-4 py-4 text-center font-serif text-sm text-black/40">
              All your pillars are complete - nice work.
            </p>
          )}

          {archived.length > 0 && (
            <div className="pt-6">
              <button
                type="button"
                onClick={() => setShowCompleted((v) => !v)}
                className="flex w-full items-center justify-between font-heading text-[11px] tracking-[0.12em] text-[#928e9d] transition-colors hover:text-[#201b2f]"
              >
                <span>Completed pillars ({archived.length})</span>
                <span>{showCompleted ? "Hide" : "Show"}</span>
              </button>
              {showCompleted && (
                <div className="mt-3 space-y-2">
                  {archived.map((goal) => (
                    <ArchivedGoalRow key={goal.id} goal={goal} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}

/** Wraps a goal card so it can be dragged to reorder via its grip handle. */
function DraggableGoalCard({
  goal,
  compact,
  accordion,
}: {
  goal: Goal;
  compact: boolean;
  /** List view shows the pillar as an accordion row that drops down its goals. */
  accordion: boolean;
}) {
  const controls = useDragControls();
  return (
    <Reorder.Item as="div" value={goal} dragListener={false} dragControls={controls}>
      <GoalCardItem
        goal={goal}
        compact={compact}
        accordion={accordion}
        twoColumns={accordion}
        dragHandle={
          accordion ? (
            <button
              type="button"
              aria-label="Drag to reorder"
              onPointerDown={(e) => controls.start(e)}
              className="absolute left-2 top-1/2 z-20 grid size-8 -translate-y-1/2 cursor-grab touch-none place-items-center rounded-full text-black/30 transition-colors hover:bg-black/5 active:cursor-grabbing"
            >
              <GripVertical className="size-4" strokeWidth={2} />
            </button>
          ) : (
            <button
              type="button"
              aria-label="Drag to reorder"
              onPointerDown={(e) => controls.start(e)}
              className={cn(
                "absolute z-20 grid size-8 cursor-grab touch-none place-items-center rounded-full transition-colors active:cursor-grabbing",
                compact
                  ? "right-2 top-2 bg-black/5 text-black/40 hover:bg-black/10"
                  : "left-2 top-2 bg-white/25 text-white backdrop-blur hover:bg-white/40 modern:left-auto modern:right-3 modern:top-3 modern:bg-transparent modern:text-black/30 modern:backdrop-blur-none modern:hover:bg-black/5",
              )}
            >
              <GripVertical className="size-4" strokeWidth={2} />
            </button>
          )
        }
      />
    </Reorder.Item>
  );
}

/** A goal rendered as the full card. When complete it offers add-to-wins + archive. */
function GoalCardItem({
  goal,
  dragHandle,
  compact,
  accordion,
  twoColumns,
}: {
  goal: Goal;
  dragHandle?: ReactNode;
  compact?: boolean;
  /** Show the pillar as an accordion row instead of a card. */
  accordion?: boolean;
  twoColumns?: boolean | undefined;
}) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { openFocus, celebrate } = useAppShell();
  const [promptGoal, setPromptGoal] = useState<CompletedGoal | null>(null);

  const next = goalProgress(goal).nextStep;

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["goals"] });
    queryClient.invalidateQueries({ queryKey: ["goal"] });
  };

  // Move the goal into (or out of) the "Completed goals" section right away,
  // before the server round-trip. Returns the previous list so we can roll
  // back if the save fails.
  const optimisticArchive = async (archived: boolean) => {
    await queryClient.cancelQueries({ queryKey: ["goals"] });
    const prev = queryClient.getQueryData<Goal[]>(["goals"]);
    queryClient.setQueryData<Goal[]>(["goals"], (old) =>
      (old ?? []).map((g) =>
        g.id === goal.id ? { ...g, archived_at: archived ? new Date().toISOString() : null } : g,
      ),
    );
    return { prev };
  };
  const rollback = (ctx: { prev: Goal[] | undefined } | undefined) => {
    if (ctx?.prev) queryClient.setQueryData(["goals"], ctx.prev);
  };

  const completeMutation = useMutation({
    mutationFn: (stepId: string) =>
      toggleStep({ data: { id: stepId, done: true, today: localToday() } }),
    onSuccess: refresh,
  });
  // "Add to wins log" both records the win and files the goal away under
  // "Completed goals" at the bottom of the list.
  const winMutation = useMutation({
    mutationFn: () =>
      completeGoal({ id: goal.id, title: goal.title, icon: goal.icon, accent: goal.accent }),
    onMutate: () => optimisticArchive(true),
    onError: (_e, _v, ctx) => rollback(ctx),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["wins"] });
      queryClient.invalidateQueries({ queryKey: ["stamps"] });
      queryClient.invalidateQueries({ queryKey: ["stamp-balance"] });
      refresh();
    },
  });
  const archiveMutation = useMutation({
    mutationFn: () => setGoalArchived({ data: { id: goal.id, archived: true } }),
    onMutate: () => optimisticArchive(true),
    onError: (_e, _v, ctx) => rollback(ctx),
    onSettled: refresh,
  });

  const open = () => navigate({ to: "/goals/$goalId", params: { goalId: goal.id } });

  const completeNext = () => {
    if (!next) return;
    celebrate();
    // This tick finishes the goal when every other step is already done.
    if (goal.steps.every((s) => s.done || s.id === next.id)) {
      setPromptGoal({ id: goal.id, title: goal.title, icon: goal.icon, accent: goal.accent });
    }
    completeMutation.mutate(next.id);
  };

  return (
    <>
      {compact ? (
        <GoalCardCompact
          goal={goal}
          dragHandle={dragHandle}
          onOpen={open}
          onFocus={() => next && openFocus(next.id)}
          onComplete={completeNext}
        />
      ) : accordion ? (
        <PillarAccordion
          goal={goal}
          dragHandle={dragHandle}
          onOpen={open}
          onOpenGoal={(id) => navigate({ to: "/goals/$goalId", params: { goalId: id } })}
          onAdd={open}
          onFocus={() => next && openFocus(next.id)}
          onComplete={completeNext}
          onAddWin={() => winMutation.mutate()}
          onArchive={() => archiveMutation.mutate()}
        />
      ) : (
        <GoalCard
          goal={goal}
          dragHandle={dragHandle}
          onOpen={open}
          onOpenGoal={(id) => navigate({ to: "/goals/$goalId", params: { goalId: id } })}
          twoColumns={twoColumns}
          onAdd={open}
          onFocus={() => next && openFocus(next.id)}
          onComplete={completeNext}
          onAddWin={() => winMutation.mutate()}
          onArchive={() => archiveMutation.mutate()}
        />
      )}
      {(winMutation.isError || archiveMutation.isError) && (
        <p className="mt-2 rounded-xl bg-clay/10 px-3 py-2 font-mono text-[11px] leading-snug text-clay-deep">
          Couldn't save:{" "}
          {String((winMutation.error ?? archiveMutation.error) as unknown).replace(
            /^Error:\s*/,
            "",
          )}
        </p>
      )}
      <GoalCompletePrompt goal={promptGoal} onClose={() => setPromptGoal(null)} />
    </>
  );
}

/** A completed/archived goal, collapsed into the toggle. Can be brought back. */
function ArchivedGoalRow({ goal }: { goal: Goal }) {
  const queryClient = useQueryClient();
  const unarchive = useMutation({
    mutationFn: () => setGoalArchived({ data: { id: goal.id, archived: false } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["goals"] }),
  });

  return (
    <div className="flex items-center justify-between gap-2 rounded-2xl bg-white px-4 py-3 shadow-sm">
      <Link
        to="/goals/$goalId"
        params={{ goalId: goal.id }}
        className="min-w-0 flex-1 truncate font-serif text-sm text-black/60 line-through decoration-black/20"
      >
        {goal.title}
      </Link>
      <button
        type="button"
        onClick={() => unarchive.mutate()}
        className="shrink-0 font-heading text-[11px] text-olive transition-opacity hover:opacity-70"
      >
        Restore
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Next-steps to-do list — every goal's next step, above the cards     */
/* ------------------------------------------------------------------ */

/** One tickable row per goal that still has a next step, shown as a to-do list. */
function NextStepTodoList({ goals }: { goals: Goal[] }) {
  const rows = goals.filter((g) => goalProgress(g).nextStep);
  if (rows.length === 0) return null;

  return (
    <section aria-label="Next steps to do">
      <h2 className="mb-2 font-heading text-[11px] tracking-[0.12em] text-[#928e9d]">
        Next steps
      </h2>
      <div className="space-y-2">
        {rows.map((goal) => (
          <NextStepTodoRow key={goal.id} goal={goal} />
        ))}
      </div>
    </section>
  );
}

function NextStepTodoRow({ goal }: { goal: Goal }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { openFocus, celebrate } = useAppShell();
  const focusEnabled = useFocusTimerEnabled();
  const [promptGoal, setPromptGoal] = useState<CompletedGoal | null>(null);

  const next = goalProgress(goal).nextStep;
  const accent = accentOf(goal);

  const toggleMutation = useMutation({
    mutationFn: (stepId: string) =>
      toggleStep({ data: { id: stepId, done: true, today: localToday() } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      queryClient.invalidateQueries({ queryKey: ["goal"] });
    },
  });

  const complete = () => {
    if (!next) return;
    celebrate();
    // This tick finishes the goal when every other step is already done.
    if (goal.steps.every((s) => s.done || s.id === next.id)) {
      setPromptGoal({ id: goal.id, title: goal.title, icon: goal.icon, accent: goal.accent });
    }
    toggleMutation.mutate(next.id);
  };

  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white px-3 py-3 shadow-sm">
      <button
        type="button"
        onClick={complete}
        aria-label={`Mark "${next?.title}" done`}
        className="grid size-7 shrink-0 place-items-center rounded-lg transition-colors hover:bg-black/5"
      >
        <svg viewBox="0 0 24 24" className={cn("size-5", accent.text)} aria-hidden>
          <path d={DIAMOND_PATH} />
        </svg>
      </button>
      <button
        type="button"
        onClick={() => navigate({ to: "/goals/$goalId", params: { goalId: goal.id } })}
        className="min-w-0 flex-1 text-left"
      >
        <span className="line-clamp-2 block font-display text-base leading-snug text-[#201b2f]">
          {next?.title}
        </span>
        <span className={cn("mt-0.5 block truncate font-heading text-[10px] tracking-[0.12em]", accent.text)}>
          {goal.title}
        </span>
      </button>
      {focusEnabled && (
        <button
          type="button"
          onClick={() => next && openFocus(next.id)}
          aria-label="Focus on this step"
          className="grid size-9 shrink-0 place-items-center rounded-xl bg-black/5 text-black/55 transition-colors hover:bg-black/10 hover:text-black"
        >
          <Timer className="size-4" strokeWidth={1.75} />
        </button>
      )}
      <GoalCompletePrompt goal={promptGoal} onClose={() => setPromptGoal(null)} />
    </div>
  );
}
