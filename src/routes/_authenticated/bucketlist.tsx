import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Check, Trash2 } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Loading } from "@/components/loading";
import {
  addBucketListItem,
  deleteBucketListItem,
  listBucketList,
  updateBucketListItem,
} from "@/lib/bucketlist.functions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/bucketlist")({
  head: () => ({
    meta: [
      { title: "Bucket List 2027 - Moongrove" },
      { name: "description", content: "Everything to do, see and try in 2027." },
    ],
  }),
  component: BucketListPage,
});

const KEY = ["bucket-list"];

function BucketListPage() {
  const qc = useQueryClient();
  const list = useServerFn(listBucketList);
  const add = useServerFn(addBucketListItem);
  const update = useServerFn(updateBucketListItem);
  const remove = useServerFn(deleteBucketListItem);
  const { data, isPending } = useQuery({ queryKey: KEY, queryFn: () => list() });
  const [text, setText] = useState("");
  const refresh = () => qc.invalidateQueries({ queryKey: KEY });

  const addM = useMutation({ mutationFn: (title: string) => add({ data: { title } }), onSuccess: () => { setText(""); refresh(); } });
  const toggleM = useMutation({ mutationFn: (v: { id: string; done: boolean }) => update({ data: v }), onSuccess: refresh });
  const delM = useMutation({ mutationFn: (id: string) => remove({ data: { id } }), onSuccess: refresh });

  const items = data ?? [];
  const doneCount = items.filter((i) => i.done).length;

  return (
    <AppShell title="Bucket List 2027" hideSettings>
      <div className="mx-auto w-full max-w-2xl space-y-5 py-4">
        <div>
          <h1 className="font-display text-4xl text-foreground">Bucket List 2027</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {items.length === 0 ? "Everything you want to do, see and try next year." : `${doneCount} of ${items.length} ticked off`}
          </p>
          {items.length > 0 && (
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(doneCount / items.length) * 100}%` }} />
            </div>
          )}
        </div>

        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim()) addM.mutate(text.trim());
          }}
        >
          <input
            aria-label="New bucket list item"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add something to your list…"
            className="min-w-0 flex-1 rounded-xl border border-border bg-card px-4 py-3 text-sm outline-hidden focus:ring-2 focus:ring-ring"
          />
          <button type="submit" disabled={!text.trim() || addM.isPending} className="shrink-0 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50">
            Add
          </button>
        </form>

        {isPending ? (
          <Loading />
        ) : (
          <ul className="space-y-2">
            {items.map((item) => (
              <li key={item.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-card px-4 py-3 ring-1 ring-border">
                <button
                  type="button"
                  aria-label={item.done ? `Untick ${item.title}` : `Tick ${item.title}`}
                  onClick={() => toggleM.mutate({ id: item.id, done: !item.done })}
                  className={cn("flex size-6 items-center justify-center rounded-full border-2 border-primary", item.done && "bg-primary text-primary-foreground")}
                >
                  {item.done && <Check className="size-4" />}
                </button>
                <span className={cn("min-w-0 break-words text-sm", item.done && "text-muted-foreground line-through")}>{item.title}</span>
                <button type="button" aria-label={`Delete ${item.title}`} onClick={() => delM.mutate(item.id)} className="text-muted-foreground hover:text-destructive">
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AppShell>
  );
}
