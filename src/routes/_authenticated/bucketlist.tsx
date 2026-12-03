import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Check, ChevronDown, Pencil, Plus, Search, Shuffle, Trash2, X } from "lucide-react";
import { bucketListGroups, filterBucketListItems } from "@/lib/bucket-list-groups";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { isPinActive } from "@/lib/bucket-pin";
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
  const [draft, setDraft] = useState("");
  const startEdit = (item: Item) => {
    renameM.reset();
    setDraft(item.title);
    setEditingItem(item);
  };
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
      if (v.done) {
        celebrate();
        setShowDone(false);
        setChosen((current) => current === v.id ? null : current);
      }
      refresh();
    },
  });
  const renameM = useMutation({
    mutationFn: (v: { id: string; title: string }) => update({ data: v }),
    onSuccess: async () => {
      await refresh();
      setEditingItem(null);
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
  const { active, completed } = bucketListGroups(filterBucketListItems(items, search));

  const renderItem = (item: Item) => (
    <li key={item.id}>
      <BucketRow
        item={item}
        onToggle={() => toggleM.mutate({ id: item.id, done: !item.done })}
        onEdit={() => startEdit(item)}
        onDelete={() => delM.mutate({ id: item.id })}
        onPin={() => pinM.mutate({ id: item.id, pinned: !isPinActive(item.pinned_at) })}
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
            <button
              type="button"
              onClick={() => toggleM.mutate({ id: chosenItem.id, done: !chosenItem.done })}
              aria-label={chosenItem.done ? `Untick ${chosenItem.title}` : `Tick ${chosenItem.title}`}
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

      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          aria-label="Search bucket list"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search your bucket list…"
          className="h-12 w-full rounded-2xl bg-card pl-12 pr-11 font-heading text-base text-foreground shadow-sm outline-hidden ring-1 ring-border placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-search-cancel-button]:appearance-none"
        />
        {search && (
          <button
            type="button"
            aria-label="Clear bucket list search"
            onClick={() => setSearch("")}
            className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-muted"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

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
        <>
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
      <Dialog open={editingItem !== null} onOpenChange={(open) => {
        if (!open && !renameM.isPending && !delM.isPending) setEditingItem(null);
      }}>
        <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit bucket list item</DialogTitle>
            <DialogDescription>Change the wording of your item.</DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={(event) => {
            event.preventDefault();
            if (editingItem && draft.trim() && !renameM.isPending) {
              renameM.mutate({ id: editingItem.id, title: draft.trim() });
            }
          }}>
            <label htmlFor="bucket-item-title" className="text-sm font-medium">Item</label>
            <Textarea id="bucket-item-title" autoFocus value={draft} maxLength={300}
              onChange={(event) => setDraft(event.target.value)} disabled={renameM.isPending}
              className="min-h-32 [overflow-wrap:anywhere]" />
            {renameM.isError && <p role="alert" className="text-sm text-destructive">Couldn’t save your changes. Please try again.</p>}
            {delM.isError && <p role="alert" className="text-sm text-destructive">Couldn’t delete your item. Please try again.</p>}
            <div className="border-t border-border pt-3">
              <Button type="button" variant="ghost"
                disabled={renameM.isPending || delM.isPending}
                onClick={() => editingItem && delM.mutate({ id: editingItem.id, fromEditor: true })}
                className="px-0 text-destructive hover:bg-transparent hover:text-destructive">
                <Trash2 /> {delM.isPending ? "Deleting…" : "Delete item"}
              </Button>
            </div>
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" disabled={renameM.isPending} onClick={() => setEditingItem(null)}>Cancel</Button>
              <Button type="submit" disabled={!draft.trim() || renameM.isPending}>{renameM.isPending ? "Saving…" : "Save changes"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** One bucket list item, in the same container style as a habit row. */
function BucketRow({
  item,
  onToggle,
  onEdit,
  onDelete,
  onPin,
}: {
  item: Item;
  onPin: () => void;
  onToggle: () => void;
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
          onClick={onToggle}
          aria-label={item.done ? `Untick ${item.title}` : `Tick ${item.title}`}
          title={item.done ? "Mark as not done" : "Tick off item"}
          className="h-auto min-w-0 flex-1 basis-24 flex-col items-start whitespace-normal px-0 text-left hover:bg-transparent"
        >
          <span
            className={cn(
              "font-heading text-base leading-tight [overflow-wrap:anywhere]",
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
