import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Pencil, Plus, Search, Shuffle, Trash2, X } from "lucide-react";
import { bucketListGroups, bucketListSections, filterBucketListItems } from "@/lib/bucket-list-groups";
import { Button } from "@/components/ui/button";
import { BucketItemDetail } from "@/components/bucket-item-detail";
import { motifFor } from "@/lib/bucket-motif";
import { PinButton } from "@/components/bucket-pin-button";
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
  const [search, setSearch] = useState("");
  const [chosen, setChosen] = useState<string | null>(null);
  const [showDone, setShowDone] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [editOnOpen, setEditOnOpen] = useState(false);
  const openItem = (item: Item, edit = false) => {
    setEditOnOpen(edit);
    setEditingItem(item);
  };
  const startEdit = (item: Item) => openItem(item, true);
  const refresh = () => qc.invalidateQueries({ queryKey: KEY });

  const addM = useMutation({
    mutationFn: (title: string) => add({ data: { title } }),
    onSuccess: () => {
      setText("");
      refresh();
    },
  });
  /** Bring a row that just moved into the Done section into view. */
  const revealRow = (id: string) => {
    const start = performance.now();
    const tryNow = () => {
      const el = document.querySelector(`#completed-bucket-items #bucket-item-${id}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "nearest" });
        return;
      }
      if (performance.now() - start < 1200) requestAnimationFrame(tryNow);
    };
    requestAnimationFrame(tryNow);
  };

  // Also reveal completions saved through the shared item details dialog.
  const previousDone = useRef(new Set(items.filter((item) => item.done).map((item) => item.id)));
  useEffect(() => {
    const justDone = items.find((item) => item.done && !previousDone.current.has(item.id));
    previousDone.current = new Set(items.filter((item) => item.done).map((item) => item.id));
    if (justDone) {
      setShowDone(true);
      setChosen((current) => current === justDone.id ? null : current);
      revealRow(justDone.id);
    }
  }, [items]);

  const toggleM = useMutation({
    mutationFn: (v: { id: string; done: boolean }) => update({ data: v }),
    onSuccess: (_r, v) => {
      if (v.done) {
        celebrate();
        setShowDone(true);
        setChosen((current) => current === v.id ? null : current);
        revealRow(v.id);
      }
      refresh();
    },
  });
  const pinM = useMutation({
    mutationFn: (v: { id: string; pinned: boolean }) => update({ data: v }),
    onSuccess: () => {
      refresh();
      qc.invalidateQueries({ queryKey: KEY });
    },
  });
  const delM = useMutation({
    mutationFn: (v: { id: string; fromEditor?: boolean }) => remove({ data: { id: v.id } }),
    onSuccess: (_r, v) => {
      if (v.fromEditor) setEditingItem(null);
      setChosen((current) => (current === v.id ? null : current));
      refresh();
    },
  });

  const doneCount = bucketListGroups(items).completed.length;
  const isSearching = search.trim().length > 0;
  const { pinned, active, completed } = bucketListSections(filterBucketListItems(items, search));

  const renderItem = (item: Item) => (
    <li key={item.id} id={`bucket-item-${item.id}`}>
      <BucketRow
        item={item}
        onToggle={() => toggleM.mutate({ id: item.id, done: !item.done })}
        onEdit={() => startEdit(item)}
        onOpen={() => openItem(item)}
        onDelete={() => delM.mutate({ id: item.id })}
        onPin={() => pinM.mutate({ id: item.id, pinned: item.pinned_at === null })}
      />
    </li>
  );

  const chosenItem = items.find((i) => i.id === chosen) ?? null;

  const surprise = () => {
    const open = items.filter((i) => !i.done);
    const pool = open.length ? open : items;
    if (!pool.length) return;
    const others = pool.length > 1 ? pool.filter((i) => i.id !== chosen) : pool;
    const pick = others[Math.floor(Math.random() * others.length)];
    if (pick) setChosen(pick.id);
  };

  return (
    <div className="w-full space-y-5 py-4">
      <div>
        <p className="text-sm text-muted-foreground">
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

      <div className="grid grid-cols-3 items-center gap-2 sm:gap-3">
        <div className="relative min-w-0">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground sm:left-3" />
          <input
            type="search"
            aria-label="Search bucket list"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search…"
            className="h-12 w-full min-w-0 rounded-lg bg-card pl-8 pr-8 font-heading text-sm text-foreground shadow-sm outline-hidden ring-1 ring-border placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring sm:pl-10 [&::-webkit-search-cancel-button]:appearance-none"
          />
          {search && (
            <Button type="button" variant="ghost" size="icon"
              aria-label="Clear bucket list search" onClick={() => setSearch("")}
              className="absolute right-0.5 top-1/2 size-7 -translate-y-1/2 text-muted-foreground">
              <X />
            </Button>
          )}
        </div>
        <Button type="button" onClick={surprise} disabled={items.length === 0}
          aria-label="Pick a random one"
          className="h-12 min-w-0 gap-1.5 rounded-lg px-2 font-semibold transition-transform hover:-translate-y-0.5 sm:px-3">
          <Shuffle />
          <span className="sm:hidden">Pick one</span>
          <span className="hidden sm:inline">Pick a random one</span>
        </Button>
        <form className="flex h-12 min-w-0 items-center rounded-lg bg-card pl-2 shadow-sm ring-1 ring-border sm:pl-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (text.trim()) addM.mutate(text.trim());
          }}>
          <input aria-label="New bucket list item" value={text}
            onChange={(event) => setText(event.target.value)} placeholder="Add item…"
            className="w-full min-w-0 flex-1 bg-transparent font-heading text-sm text-foreground outline-hidden placeholder:text-muted-foreground" />
          <Button type="submit" variant="ghost" size="icon" aria-label="Add to bucket list"
            disabled={!text.trim() || addM.isPending} className="mx-0.5 size-9 shrink-0 text-primary">
            <Plus />
          </Button>
        </form>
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
            <button
              type="button"
              onClick={() => openItem(chosenItem)}
              aria-label={`Open ${chosenItem.title}`} 
              className="min-w-0 flex-1 text-left font-heading text-lg leading-tight text-[#201b2f] [overflow-wrap:anywhere]"
            >
              {chosenItem.title}
            </button>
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
          <Button type="button" variant="ghost" size="sm" onClick={() => startEdit(chosenItem)}>
            <Pencil /> Edit item
          </Button>
          <PinButton
            pinned={chosenItem.pinned_at !== null}
            onClick={() => pinM.mutate({ id: chosenItem.id, pinned: chosenItem.pinned_at === null })}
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

      {items.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
          <p className="font-heading text-base text-black">Nothing on the list yet</p>
          <p className="mt-2 font-serif text-sm text-black/50">
            Add the trips, the treats and the things you have always wanted to try.
          </p>
        </div>
      ) : (
        <>
          {pinned.length > 0 && (
            <section>
              <p className="px-3 pb-1 text-xs text-muted-foreground">Pinned</p>
              <ul aria-label="Pinned bucket list items" className="space-y-2">{pinned.map(renderItem)}</ul>
            </section>
          )}
          {active.length > 0 ? (
            <ul aria-label="Bucket list items" className="space-y-2">{active.map(renderItem)}</ul>
          ) : (
            <p className="py-4 text-center text-sm text-muted-foreground">
              {isSearching ? "No active items match your search." : "All done for now ✨"}
            </p>
          )}
          {completed.length > 0 && (
            <section>
              {isSearching ? (
                <p className="px-3 py-2 text-sm text-muted-foreground">Done ({completed.length})</p>
              ) : (
                <Button type="button" variant="ghost" size="sm"
                  aria-expanded={showDone} aria-controls="completed-bucket-items"
                  onClick={() => setShowDone((value) => !value)} className="text-muted-foreground">
                  <ChevronDown className={cn("transition-transform", showDone && "rotate-180")} />
                  {showDone ? "Hide done" : `Done (${completed.length})`}
                </Button>
              )}
              {(showDone || isSearching) && (
                <ul id="completed-bucket-items" aria-label="Completed bucket list items" className="mt-2 space-y-2">
                  {completed.map(renderItem)}
                </ul>
              )}
            </section>
          )}
        </>
      )}
      {editingItem && <BucketItemDetail key={editingItem.id} item={editingItem}
        initiallyEditing={editOnOpen} onClose={() => setEditingItem(null)} />}

    </div>
  );
}

/** One bucket list item, in the same container style as a habit row. */
function BucketRow({
  item,
  onToggle,
  onOpen,
  onEdit,
  onDelete,
  onPin,
}: {
  item: Item;
  onPin: () => void;
  onToggle: () => void;
  onOpen: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex w-full flex-wrap items-center gap-2 rounded-2xl bg-card py-2.5 pl-3 pr-2.5 shadow-sm">
      <span className="tile-pink grid size-11 shrink-0 place-items-center rounded-xl text-[#4f1506]">
        <Motif id={motifFor(item.id)} className="size-6" />
      </span>

        <Button
          type="button"
          variant="ghost"
          onClick={onOpen}
          aria-label={`Open ${item.title}`}
          title="Open item"
          className="h-auto min-w-0 flex-1 basis-24 flex-col items-start whitespace-normal px-0 text-left hover:bg-transparent"
        >
          <span
            className={cn(
              "font-heading text-base font-normal leading-tight [overflow-wrap:anywhere]",
              item.done ? "text-muted-foreground line-through" : "text-foreground",
            )}
          >
            {item.title}
          </span>
          {item.done && item.done_at && (
            <span className="mt-1 font-heading text-[10px] tracking-wide text-[#928e9d]">
              Done {shortDate(item.done_at)}
            </span>
          )}
        </Button>

      <Button type="button" variant="ghost" size="icon" onClick={onEdit}
        aria-label={`Edit item: ${item.title}`} title="Edit item" className="shrink-0 text-muted-foreground">
        <Pencil className="size-4" />
      </Button>

      <button
        type="button"
        onClick={onToggle}
        aria-label={item.done ? `Untick ${item.title}` : `Tick ${item.title}`}
        className="btn-pink grid size-11 shrink-0 place-items-center rounded-xl text-[#201b2f] transition-transform hover:-translate-y-0.5"
      >
        <Check className="size-6" strokeWidth={2.5} />
      </button>

      <PinButton pinned={item.pinned_at !== null} onClick={onPin} title={item.title} />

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
