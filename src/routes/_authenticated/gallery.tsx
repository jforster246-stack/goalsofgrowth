import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Check, Pencil, Plus } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { CARD_LIFT } from "@/components/home-cards";
import { Button } from "@/components/ui/button";
import { ModalShell } from "@/components/artwork-modal";
import { Stamp } from "@/components/stamp";
import { type Accent } from "@/components/goal-ui";
import { StampStyleEditor } from "@/components/stamp-style-editor";
import { WinFormModal, winStampStyle, type EditableWin } from "@/components/win-form-modal";
import { WinDetailModal } from "@/components/win-detail-modal";
import { goalsQueryOptions, stampsQueryOptions, winsQueryOptions } from "@/lib/goal-queries";
import { updateStamp } from "@/lib/stamps.functions";
import { updateGoalDetails } from "@/lib/goals.functions";
import { mergeStamps, type StampView } from "@/lib/stamp-view";
import { cn } from "@/lib/utils";
import { moongroveMonths } from "@/lib/moongrove-months";

export const Route = createFileRoute("/_authenticated/gallery")({
  head: () => ({ meta: [
    { title: "My Moongrove — completed goals & wins" },
    { name: "description", content: "Your completed goals and personal wins, kept together in My Moongrove." },
    { property: "og:title", content: "My Moongrove — completed goals & wins" },
    { property: "og:description", content: "Look back on completed goals and celebrate the wins you log." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: GalleryPage,
});

type GalleryGoal = {
  id: string; title: string; accent: string; icon: string | null;
  why: string | null; vision: string | null;
  steps: { id: string; title: string; done: boolean }[];
};

function GalleryPage() {
  const queryClient = useQueryClient();
  const { data: goals } = useQuery(goalsQueryOptions);
  const { data: stamps } = useQuery(stampsQueryOptions);
  const { data: wins } = useQuery(winsQueryOptions);
  const [adding, setAdding] = useState(false);
  const [editingWin, setEditingWin] = useState<EditableWin | null>(null);
  const [viewingWin, setViewingWin] = useState<EditableWin | null>(null);
  const [detailGoal, setDetailGoal] = useState<{ stamp: StampView; goal?: GalleryGoal | undefined } | null>(null);
  const goalStamps = mergeStamps(stamps, goals);
  type Achievement = { kind: "goal"; stamp: StampView; date: string | null } | { kind: "win"; win: EditableWin; date: string };
  const achievements: Achievement[] = [
    ...goalStamps.map((stamp): Achievement => ({ kind: "goal", stamp, date: stamp.earnedAt })),
    ...(wins ?? []).map((win): Achievement => ({ kind: "win", win, date: win.achieved_on })),
  ];
  const months = moongroveMonths(achievements, (item) => item.date);
  const saveStyle = useMutation({
    mutationFn: async ({ stamp, icon, accent }: { stamp: StampView; icon: string | null; accent: string }) => {
      if (stamp.stampId) return updateStamp({ data: { id: stamp.stampId, icon: icon ?? undefined, accent } });
      if (!stamp.goalId) throw new Error("This completed goal is no longer available.");
      return updateGoalDetails({ data: { id: stamp.goalId, title: stamp.title, icon: icon ?? "", accent: accent as Accent } });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stamps"] });
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      setDetailGoal(null);
    },
  });
  return (
    <AppShell title="My Moongrove">
      <div className="mt-6 space-y-8">
        <div className="flex flex-col items-start gap-3">
          <Button onClick={() => setAdding(true)} size="lg" className="h-14 rounded-full px-8 text-base"><Plus className="size-5" />Log a win</Button>
          <p className="text-sm text-muted-foreground">{goalStamps.length} completed goals · {wins?.length ?? 0} logged wins</p>
        </div>
        {months.length === 0 && <p className="text-sm text-muted-foreground">Your completed goals and logged wins will be kept here.</p>}
        {months.map((month) => (
          <section key={month.key} aria-label={month.label}>
            <h2 className="border-b border-border pb-3 font-heading text-base text-foreground">{month.label}<span className="ml-2 text-sm text-muted-foreground">{month.entries.length}</span></h2>
            {/* One recent-win style card per achievement, laid out in a grid. */}
            <ul className="mt-3 grid grid-cols-2 items-stretch gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {month.entries.map((item) => {
                const title = item.kind === "goal" ? item.stamp.title : item.win.title;
                const style = item.kind === "goal" ? item.stamp : winStampStyle(item.win.kind, item.win.icon, item.win.accent);
                const note = item.kind === "win" ? item.win.note?.trim() : "";
                return (
                  <li key={item.kind === "goal" ? `goal-${item.stamp.key}` : `win-${item.win.id}`} className="flex">
                    <Button variant="ghost" aria-label={`${item.kind === "goal" ? "Goal" : "Win"}: ${title}`}
                      onClick={() => item.kind === "goal" ? setDetailGoal({ stamp: item.stamp, goal: goals?.find((goal) => goal.id === item.stamp.goalId) }) : setViewingWin(item.win)}
                      className={cn(
                        "card-win h-full w-full min-w-0 flex-col items-center gap-2 whitespace-normal rounded-3xl p-5 text-center text-card-foreground hover:bg-[image:var(--s-win)]",
                        CARD_LIFT,
                      )}>
                      <Stamp icon={style.icon} accent={style.accent} className="size-16 shrink-0" />
                      <span className="min-w-0">
                        <span className="block font-display text-base leading-tight text-foreground [overflow-wrap:anywhere]">{title}</span>
                        <span className="mt-1 block font-heading text-[10px] tracking-wide text-muted-foreground">{item.kind === "goal" ? "Completed goal" : "Logged win"}{item.date && ` · ${new Date(`${item.date.slice(0, 10)}T00:00:00`).toLocaleDateString("en", { day: "numeric", month: "short" })}`}</span>
                        {note && (
                          <span className="mt-1.5 line-clamp-3 whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{note}</span>
                        )}
                      </span>
                    </Button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      {adding && <WinFormModal onClose={() => setAdding(false)} />}
      {editingWin && <WinFormModal win={editingWin} onClose={() => setEditingWin(null)} />}
      {viewingWin && (
        <WinDetailModal
          win={viewingWin}
          onEdit={() => { setEditingWin(viewingWin); setViewingWin(null); }}
          onClose={() => setViewingWin(null)}
        />
      )}
      {detailGoal && <GoalInfoModal stamp={detailGoal.stamp} goal={detailGoal.goal} saving={saveStyle.isPending}
        onSave={(icon, accent) => saveStyle.mutate({ stamp: detailGoal.stamp, icon, accent })}
        onClose={() => setDetailGoal(null)} />}
    </AppShell>
  );
}

function GoalInfoModal({
  stamp,
  goal,
  saving,
  onSave,
  onClose,
}: {
  stamp: StampView;
  goal?: GalleryGoal | undefined;
  saving: boolean;
  onSave: (icon: string | null, accent: string) => void;
  onClose: () => void;
}) {
  const [icon, setIcon] = useState<string | null>(stamp.icon);
  const [accent, setAccent] = useState<string>(stamp.accent);
  const [editing, setEditing] = useState(false);
  const dirty = icon !== stamp.icon || accent !== stamp.accent;

  const steps = goal?.steps ?? [];
  const doneCount = steps.filter((s) => s.done).length;

  return (
    <ModalShell
      title={editing ? "Edit completed goal" : "Completed goal"}
      onClose={onClose}
      headerAction={
        editing ? undefined : (
          <button
            type="button"
            onClick={() => setEditing(true)}
            aria-label="Edit completed goal"
            className="grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-black/5 hover:text-foreground"
          >
            <Pencil className="size-[18px]" strokeWidth={2} />
          </button>
        )
      }
    >
      <div className="mt-2 flex flex-col items-center gap-3 text-center">
        <Stamp icon={icon} accent={accent} className="size-24" />
        <p className="font-display text-2xl leading-tight text-foreground">
          {stamp.title}
        </p>
        <p className="flex items-center gap-1.5 font-serif text-sm text-muted-foreground">
          <Check className="size-4 text-foreground" strokeWidth={2.5} /> Completed
        </p>
      </div>

      {/* Recolour / re-icon */}
      {editing && <div className="mt-5">
        <StampStyleEditor
          icon={icon}
          accent={accent}
          onIcon={setIcon}
          onAccent={setAccent}
        />
        <Button
          type="button"
          onClick={() => onSave(icon, accent)}
          disabled={!dirty || saving}
          className="mt-4 w-full rounded-2xl bg-primary py-3 font-heading text-sm text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:opacity-40"
        >
          {saving ? "Saving…" : "Save look"}
        </Button>
      </div>}

      {goal?.why?.trim() && (
        <section className="mt-5">
          <p className="font-heading text-sm text-foreground">
            Why I did this
          </p>
          <p className="mt-1 whitespace-pre-wrap font-serif text-sm leading-relaxed text-muted-foreground">
            {goal.why}
          </p>
        </section>
      )}

      {goal?.vision?.trim() && (
        <section className="mt-4">
          <p className="font-heading text-sm text-foreground">
            What it looked like when done
          </p>
          <p className="mt-1 whitespace-pre-wrap font-serif text-sm leading-relaxed text-muted-foreground">
            {goal.vision}
          </p>
        </section>
      )}

      {steps.length > 0 && (
        <section className="mt-4">
          <p className="font-heading text-sm text-foreground">
            Steps
            <span className="ml-1.5 font-mono text-xs text-muted-foreground">
              {doneCount}/{steps.length}
            </span>
          </p>
          <ul className="mt-2 space-y-1.5">
            {steps.map((st) => (
              <li key={st.id} className="flex items-center gap-2">
                <span
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-md",
                    st.done
                      ? "bg-primary text-primary-foreground"
                      : "border-2 border-border",
                  )}
                >
                  {st.done && <Check className="size-3" strokeWidth={3} />}
                </span>
                <span
                  className={cn(
                    "font-serif text-sm",
                    st.done
                      ? "text-muted-foreground line-through decoration-border"
                      : "text-foreground",
                  )}
                >
                  {st.title}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </ModalShell>
  );
}
