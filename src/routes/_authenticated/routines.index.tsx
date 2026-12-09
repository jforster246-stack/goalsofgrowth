import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronRight, Plus } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Loading } from "@/components/loading";
import { Stamp } from "@/components/stamp";
import { checklistsQueryOptions } from "@/lib/goal-queries";
import { addChecklistItem, createChecklist } from "@/lib/checklists.functions";
import { ROUTINE_TEMPLATES, type RoutineTemplate } from "@/lib/routine-templates";

export const Route = createFileRoute("/_authenticated/routines/")({
  head: () => ({
    meta: [
      { title: "Routines and menus - Moongrove" },
      {
        name: "description",
        content:
          "Simple checklists for your routines — tick things off, then reset the list to run it again.",
      },
      { property: "og:title", content: "Routines and menus - Moongrove" },
      { property: "og:description", content: "Your personal routines and repeatable checklists in Moongrove." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RoutinesPage,
});

type Item = { id: string; done: boolean };
type Checklist = {
  id: string;
  title: string;
  icon: string | null;
  items: Item[];
};

function RoutinesPage() {
  const { data: lists, isPending } = useQuery(checklistsQueryOptions);

  const existingTitles = new Set(
    (lists ?? []).map((l) => l.title.trim().toLowerCase()),
  );

  return (
    <AppShell title="Routines and menus" hideSettings>
      <div className="mt-4 pb-4">
        <p className="font-serif text-sm text-black/50">
          Simple checklists for your routines. Open one to tick things off, then
          reset it to run again.
        </p>

        {isPending || !lists ? (
          <Loading />
        ) : lists.length === 0 ? (
          <div className="mt-6 rounded-2xl bg-white p-8 text-center shadow-sm">
            <p className="font-heading text-base text-black">No routines yet</p>
            <p className="mt-2 font-serif text-sm text-black/50">
              Tap the + button to make one — a morning ritual, a packing list,
              anything you repeat.
            </p>
          </div>
        ) : (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(lists as Checklist[]).map((list) => (
              <RoutineCard key={list.id} list={list} />
            ))}
          </div>
        )}

        {lists && <StarterRoutines existingTitles={existingTitles} />}
      </div>
    </AppShell>
  );
}

/** Offers each ready-made routine the user hasn't already added. */
function StarterRoutines({ existingTitles }: { existingTitles: Set<string> }) {
  const available = ROUTINE_TEMPLATES.filter(
    (t) => !existingTitles.has(t.title.trim().toLowerCase()),
  );
  if (available.length === 0) return null;

  return (
    <div className="mt-8">
      <p className="font-heading text-sm text-olive">Ready-made routines</p>
      <p className="mt-1 font-serif text-sm text-black/50">
        Add one to your routines in a tap, then make it your own.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {available.map((t) => (
          <StarterCard key={t.id} template={t} />
        ))}
      </div>
    </div>
  );
}

/** A single starter: tapping it builds the checklist and its items for real. */
function StarterCard({ template }: { template: RoutineTemplate }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const add = useMutation({
    mutationFn: async () => {
      const list = await createChecklist({ data: { title: template.title } });
      for (const text of template.items) {
        await addChecklistItem({ data: { checklistId: list.id, text } });
      }
      return list;
    },
    onSuccess: async (list) => {
      await queryClient.invalidateQueries({ queryKey: ["checklists"] });
      navigate({ to: "/routines/$routineId", params: { routineId: list.id } });
    },
  });

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-olive/30 bg-white/60 p-4">
      <div className="flex items-center gap-2.5">
        <Stamp icon={null} accent="mint" className="size-11 shrink-0" />
        <span className="min-w-0 flex-1 font-heading text-base text-black">
          {template.title}
        </span>
      </div>
      <p className="font-serif text-sm text-black/55">{template.blurb}</p>
      <p className="font-mono text-[11px] text-black/40">
        {template.items.length} prompts
      </p>
      <button
        type="button"
        onClick={() => add.mutate()}
        disabled={add.isPending}
        className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-olive py-2.5 font-heading text-sm text-white shadow-sm transition-colors hover:bg-olive/90 disabled:opacity-40"
      >
        <Plus className="size-4" strokeWidth={2} />
        {add.isPending ? "Adding…" : "Add to my routines"}
      </button>
    </div>
  );
}

/** A compact routine summary that opens the full routine on its own page. */
function RoutineCard({ list }: { list: Checklist }) {
  const total = list.items.length;
  const done = list.items.filter((i) => i.done).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <Link
      to="/routines/$routineId"
      params={{ routineId: list.id }}
      className="group flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm transition-transform hover:-translate-y-0.5"
    >
      <div className="flex items-center gap-2.5">
        <Stamp icon={list.icon} accent="mint" className="size-11 shrink-0" />
        <span className="min-w-0 flex-1 truncate font-heading text-base text-black">
          {list.title}
        </span>
        <ChevronRight className="size-5 shrink-0 text-black/25 transition-colors group-hover:text-black/50" />
      </div>

      <div className="flex items-center gap-2">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/10">
          <div
            className="h-full rounded-full bg-olive transition-[width] duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="shrink-0 font-mono text-[11px] text-black/40">
          {done}/{total}
        </span>
      </div>
    </Link>
  );
}
