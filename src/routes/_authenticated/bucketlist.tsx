import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Check, Pin, PinOff, Plus, Shuffle, Trash2, X } from "lucide-react";
import { isPinActive } from "@/lib/bucket-pin";
import { AppShell, useAppShell } from "@/components/app-shell";
import { Loading } from "@/components/loading";
import { Motif } from "@/components/motif-icons";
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
      { property: "og:title", content: "Bucket List 2027 - Moongrove" },
      { property: "og:description", content: "Everything to do, see and try in 2027." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: BucketListPage,
});

const KEY = ["bucket-list"];

/** Hand-drawn motifs, one per row, chosen from the item's own id so it never moves. */
const MOTIF_SET = ["m027", "m010", "m057", "m001", "m040", "m072", "m088", "m104", "m118", "m130"];

function motifFor(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i += 1) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return MOTIF_SET[h % MOTIF_SET.length] ?? "m027";
}

/** "12 Mar" from a timestamp string. */
function shortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

type Item = {
  id: string;
  title: string;
  done: boolean;
  done_at: string | null;
  created_at: string;
  pinned_at: string | null;
};

function BucketListPage() {
  const list = useServerFn(listBucketList);
  const { data, isPending } = useQuery({ queryKey: KEY, queryFn: () => list() });

  return (
    <AppShell title="Bucket List 2027" titleLeft hideSettings>
      {isPending ? <Loading /> : <BucketListBody items={(data ?? []) as Item[]} />}
    </AppShell>
  );
}

/** The list itself. Rendered inside <AppShell> so ticking an item can celebrate. */
function BucketListBody({ items }: { items: Item[] }) {
  const qc = useQueryClient();
  const { celebrate } = useAppShell();
  const add = useServerFn(addBucketListItem);
  const update = useServerFn(updateBucketListItem);
  const remove = useServerFn(deleteBucketListItem);
  const [text, setText] = useState("");
  const [chosen, setChosen] = useState<string | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: KEY });

  const addM = useMutation({
    mutationFn: (title: string) => add({ data: { title } }),
    onSuccess: () => {
      setText("");
      refresh();
    },
  });
  const toggleM = useMutation({
    mutationFn: (v: { id: string; done: boolean }) => update({ data: v }),
    onSuccess: (_r, v) => {
      if (v.done) celebrate();
      refresh();
    },
  });
  const renameM = useMutation({
    mutationFn: (v: { id: string; title: string }) => update({ data: v }),
    onSuccess: refresh,
  });
  const pinM = useMutation({
    mutationFn: (v: { id: string; pinned: boolean }) => update({ data: v }),
    onSuccess: () => {
      refresh();
      qc.invalidateQueries({ queryKey: KEY });
    },
  });
  const delM = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: refresh,
  });

  const doneCount = items.filter((i) => i.done).length;

  const chosenItem = items.find((i) => i.id === chosen) ?? null;

  const surprise = () => {
    const open = items.filter((i) => !i.done);
    const pool = open.length ? open : items;
    if (!pool.length) return;
    const others = pool.length > 1 ? pool.filter((i) => i.id !== chosen) : pool;
    setChosen(others[Math.floor(Math.random() * others.length)]!.id);
  };

  return (
    <div className="w-full space-y-5 py-4">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="font-display text-4xl text-foreground">Bucket List 2027</h1>
          <button
            type="button"
            onClick={surprise}
            disabled={items.length === 0}
            className="flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-40"
          >
            <Shuffle className="size-4" /> Pick one for me
          </button>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {items.length === 0
            ? "Everything you want to do, see and try next year."
            : `${doneCount} of ${items.length} ticked off`}
        </p>
        {items.length > 0 && (
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${(doneCount / items.length) * 100}%` }}
            />
          </div>
        )}
      </div>

      {chosenItem && (
        <section className="rounded-2xl bg-primary/5 p-4 ring-1 ring-primary/20 [animation:rise_0.25s_both]">
          <div className="flex items-start justify-between gap-2">
            <p className="font-serif text-xs italic text-muted-foreground">Picked for you</p>
            <button
              type="button"
              aria-label="Clear pick"
              onClick={() => setChosen(null)}
              className="grid size-7 place-items-center rounded-full text-muted-foreground hover:bg-black/5"
            >
              <X className="size-4" />
            </button>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <span className="tile-pink grid size-11 shrink-0 place-items-center rounded-xl text-[#4f1506]">
              <Motif id={motifFor(chosenItem.id)} className="size-6" />
            </span>
            <p className="min-w-0 flex-1 font-heading text-lg leading-tight text-[#201b2f] [overflow-wrap:anywhere]">
              {chosenItem.title}
            </p>
            <button
              type="button"
              onClick={() => toggleM.mutate({ id: chosenItem.id, done: !chosenItem.done })}
              aria-label={
                chosenItem.done ? `Untick ${chosenItem.title}` : `Tick ${chosenItem.title}`
              }
              className="btn-pink grid size-11 shrink-0 place-items-center rounded-xl text-[#201b2f] transition-transform hover:-translate-y-0.5"
            >
              <Check className="size-6" strokeWidth={2.5} />
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-4">
          <PinButton
            pinned={isPinActive(chosenItem.pinned_at)}
            onClick={() => pinM.mutate({ id: chosenItem.id, pinned: !isPinActive(chosenItem.pinned_at) })}
            label
          />
          {items.length > 1 && (
            <button
              type="button"
              onClick={surprise}
              className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              <Shuffle className="size-3.5" /> Try another
            </button>
          )}
          </div>
        </section>
      )}

      <form
        className="flex w-full items-center gap-2 rounded-2xl bg-white py-2.5 pl-3 pr-2.5 shadow-sm"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) addM.mutate(text.trim());
        }}
      >
        <span className="tile-pink grid size-11 shrink-0 place-items-center rounded-xl text-[#4f1506]">
          <Plus className="size-5" strokeWidth={2.5} />
        </span>
        <input
          aria-label="New bucket list item"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add something you want to do…"
          className="min-w-0 flex-1 bg-transparent font-heading text-base text-[#201b2f] outline-hidden placeholder:text-black/30"
        />
        <button
          type="submit"
          aria-label="Add to bucket list"
          disabled={!text.trim() || addM.isPending}
          className="btn-pink grid size-11 shrink-0 place-items-center rounded-xl text-[#201b2f] transition-transform hover:-translate-y-0.5 disabled:opacity-40"
        >
          <Plus className="size-6" strokeWidth={2.5} />
        </button>
      </form>

      {items.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
          <p className="font-heading text-base text-black">Nothing on the list yet</p>
          <p className="mt-2 font-serif text-sm text-black/50">
            Add the trips, the treats and the things you have always wanted to try.
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.id}>
              <BucketRow
                item={item}
                onToggle={() => toggleM.mutate({ id: item.id, done: !item.done })}
                onRename={(title) => renameM.mutate({ id: item.id, title })}
                onDelete={() => delM.mutate(item.id)}
                onPin={() => pinM.mutate({ id: item.id, pinned: !isPinActive(item.pinned_at) })}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** One bucket list item, in the same container style as a habit row. */
function BucketRow({
  item,
  onToggle,
  onRename,
  onDelete,
  onPin,
}: {
  item: Item;
  onPin: () => void;
  onToggle: () => void;
  onRename: (title: string) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(item.title);

  const startEdit = () => {
    setDraft(item.title);
    setEditing(true);
  };

  const commit = () => {
    const next = draft.trim();
    setEditing(false);
    if (next && next !== item.title) onRename(next);
    else setDraft(item.title);
  };

  return (
    <div className="flex w-full items-center gap-2 rounded-2xl bg-white py-2.5 pl-3 pr-2.5 shadow-sm">
      <span className="tile-pink grid size-11 shrink-0 place-items-center rounded-xl text-[#4f1506]">
        <Motif id={motifFor(item.id)} className="size-6" />
      </span>

      {editing ? (
        <input
          autoFocus
          aria-label={`Rename ${item.title}`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commit();
            }
            if (e.key === "Escape") {
              setDraft(item.title);
              setEditing(false);
            }
          }}
          className="min-w-0 flex-1 rounded-lg bg-black/[0.04] px-2 py-1 font-heading text-base text-[#201b2f] outline-hidden focus:ring-2 focus:ring-ring"
        />
      ) : (
        <button
          type="button"
          onClick={startEdit}
          aria-label={`Edit ${item.title}`}
          className="flex min-w-0 flex-1 flex-col items-start text-left"
        >
          <span
            className={cn(
              "font-heading text-base leading-tight [overflow-wrap:anywhere]",
              item.done ? "text-black/40 line-through decoration-black/30" : "text-[#201b2f]",
            )}
          >
            {item.title}
          </span>
          {item.done && item.done_at && (
            <span className="mt-1 font-heading text-[10px] tracking-wide text-[#928e9d]">
              Done {shortDate(item.done_at)}
            </span>
          )}
        </button>
      )}

      <button
        type="button"
        onClick={onToggle}
        aria-label={item.done ? `Untick ${item.title}` : `Tick ${item.title}`}
        className="btn-pink grid size-11 shrink-0 place-items-center rounded-xl text-[#201b2f] transition-transform hover:-translate-y-0.5"
      >
        <Check className="size-6" strokeWidth={2.5} />
      </button>

      <PinButton pinned={isPinActive(item.pinned_at)} onClick={onPin} title={item.title} />

      <button
        type="button"
        onClick={onDelete}
        aria-label={`Delete ${item.title}`}
        className="grid size-9 shrink-0 place-items-center rounded-xl text-black/25 transition-colors hover:bg-black/[0.04] hover:text-destructive"
      >
        <Trash2 className="size-4" />
      </button>
    </div>
  );
}

function PinButton({
  pinned,
  onClick,
  label,
  title,
}: {
  pinned: boolean;
  onClick: () => void;
  label?: boolean;
  title?: string;
}) {
  const name = pinned ? "Unpin from home" : "Pin to home for a week";
  if (label)
    return (
      <button
        type="button"
        onClick={onClick}
        className="flex items-center gap-1.5 text-xs font-semibold text-primary underline underline-offset-4"
      >
        {pinned ? <PinOff className="size-3.5" /> : <Pin className="size-3.5" />} {name}
      </button>
    );
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={title ? `${name}: ${title}` : name}
      aria-pressed={pinned}
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-xl transition-colors hover:bg-black/[0.04]",
        pinned ? "text-primary" : "text-black/25 hover:text-foreground",
      )}
    >
      <Pin className={cn("size-4", pinned && "fill-current")} />
    </button>
  );
}
