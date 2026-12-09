import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Shuffle } from "lucide-react";
import { toast } from "sonner";
import { StepActionsModal } from "@/components/step-actions-modal";
import { HabitFormModal } from "@/components/habit-form-modal";
import { useAppShell } from "@/components/app-shell";
import { localToday, type GoalWithSteps } from "@/components/goal-ui";
import { deleteStep, toggleStep } from "@/lib/goals.functions";
import { randomGoalStep } from "@/lib/random-goal-step";

type Step = GoalWithSteps["steps"][number];

export function RandomStepPicker({ goals }: { goals: GoalWithSteps[] }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { celebrate } = useAppShell();
  const [picked, setPicked] = useState<Step | null>(null);
  const [habitName, setHabitName] = useState<string | null>(null);
  const steps = goals.filter((goal) => !goal.archived_at).flatMap((goal) => goal.steps);
  const hasSteps = steps.some((step) => !step.done);
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["goals"] });
    queryClient.invalidateQueries({ queryKey: ["goal"] });
  };
  const onError = () => toast.error("Couldn't save that change. Please try again.");
  const toggle = useMutation({
    mutationFn: (step: Step) => toggleStep({ data: { id: step.id, done: !step.done, today: localToday() } }),
    onSuccess: () => { refresh(); celebrate(); },
    onError,
  });
  const remove = useMutation({
    mutationFn: (id: string) => deleteStep({ data: { id } }),
    onSuccess: refresh,
    onError,
  });

  return (
    <>
      <div>
        <button
          type="button"
          disabled={!hasSteps || toggle.isPending || remove.isPending}
          onClick={() => setPicked(randomGoalStep(steps))}
          className="btn-pink inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl px-4 py-2.5 font-heading text-sm disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Shuffle className="size-4 shrink-0" aria-hidden="true" />
          Pick a random step
        </button>
        {!hasSteps && <p className="mt-2 text-sm text-muted-foreground">No unfinished steps to pick right now.</p>}
      </div>
      {picked && (
        <StepActionsModal
          title={picked.title}
          done={picked.done}
          goalName={picked.goalTitle}
          pillarName={picked.pillarTitle}
          onClose={() => setPicked(null)}
          onRename={() => {}}
          onToggle={() => toggle.mutate(picked)}
          onDelete={() => remove.mutate(picked.id)}
          onAddAsHabit={(name) => { setPicked(null); setHabitName(name); }}
          onGoToGoal={() => navigate({ to: "/goals/$goalId", params: { goalId: picked.goalId } })}
        />
      )}
      {habitName !== null && <HabitFormModal initialName={habitName} onClose={() => setHabitName(null)} />}
    </>
  );
}