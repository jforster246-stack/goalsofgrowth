import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Check, Pin, Shuffle, X } from "lucide-react";
import { listBucketList, updateBucketListItem } from "@/lib/bucketlist.functions";
import { isPinActive } from "@/lib/bucket-pin";
import { motifFor } from "@/lib/bucket-motif";
import { Motif } from "@/components/motif-icons";
import { PinButton } from "@/components/bucket-pin-button";
import { BucketItemDetail, type BucketItem } from "@/components/bucket-item-detail";
import { Button } from "@/components/ui/button";
import { useAppShell } from "@/components/app-shell-context";

const KEY = ["bucket-list"];

/**
 * The home page bucket list spot: items pinned this week, plus a "Pick one for me"
 * button that draws a random item straight here without opening the bucket list.
 */
export function PinnedBucketCard() {
  const qc = useQueryClient();
  const { celebrate } = useAppShell();
  const list = useServerFn(listBucketList);
  const update = useServerFn(updateBucketListItem);
  const { data } = useQuery({ queryKey: KEY, queryFn: () => list() });
  const [opened, setOpened] = useState<BucketItem | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);

  const items = data ?? [];
  const pinned = items.filter((i) => !i.done && isPinActive(i.pinned_at));
  const chosenItem = items.find((i) => i.id === chosen) ?? null;

  const refresh = () => qc.invalidateQueries({ queryKey: KEY });

  const toggleM = useMutation({
    mutationFn: (v: { id: string; done: boolean }) => update({ data: v }),
    onSuccess: (_r, v) => {
      refresh();
      if (v.done) {
        celebrate();
        setChosen(null);
      }
    },
  });

  const pinM = useMutation({
    mutationFn: (v: { id: string; pinned: boolean }) => update({ data: v }),
    onSuccess: refresh,
  });

  const surprise = () => {
    const open = items.filter((i) => !i.done);
    const pool = open.length ? open : items;
    if (!pool.length) return;
    const others = pool.length > 1 ? pool.filter((i) => i.id !== chosen) : pool;
    const pick = others[Math.floor(Math.random() * others.length)];
    if (pick) setChosen(pick.id);
  };

  if (!data) return null;

  return (
    <section>
      <div className="flex items-center justify-between gap-3">
        <p className="font-heading text-[11px] tracking-[0.12em] text-[#928e9d]">
          {pinned.length ? "Pinned from your bucket list this week" : "Bucket list pin"}
        </p>
        <button
          type="button"
          onClick={surprise}
          disabled={items.length === 0}
          className="flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-40"
        >
          <Shuffle className="size-3.5" /> Pick one for me
        </button>
      </div>

      {chosenItem && (
        <div className="mt-3 rounded-2xl bg-primary/5 p-4 ring-1 ring-primary/20 [animation:rise_0.25s_both]">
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
              onClick={() => setOpened(chosenItem)}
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
            <PinButton
              pinned={isPinActive(chosenItem.pinned_at)}
              onClick={() =>
                pinM.mutate({ id: chosenItem.id, pinned: !isPinActive(chosenItem.pinned_at) })
              }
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
        </div>
      )}

      {pinned.length ? (
        <ul className="mt-3 space-y-2">
          {pinned.map((i) => (
            <li key={i.id}>
              <div className="flex w-full items-center gap-3 rounded-2xl bg-card px-4 py-3 shadow-sm">
                <Pin className="size-4 shrink-0 fill-current text-primary" />
                <Button variant="ghost" aria-label={`Open ${i.title}`} onClick={() => setOpened(i)}
                  className="h-auto min-w-0 flex-1 justify-start whitespace-normal px-0 text-left font-heading [overflow-wrap:anywhere]">
                  {i.title}
                </Button>
                <Button variant="ghost" size="icon" aria-label={`Tick ${i.title}`} onClick={() => toggleM.mutate({ id: i.id, done: true })}>
                  <Check className="size-5 text-primary" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : items.length ? (
        <button
          type="button"
          onClick={surprise}
          className="mt-3 flex w-full items-center gap-3 rounded-2xl bg-white px-4 py-3 text-left shadow-sm transition-transform hover:-translate-y-0.5"
        >
          <Pin className="size-4 shrink-0 text-black/30" />
          <span className="min-w-0 flex-1 font-heading text-sm text-black/50">
            Nothing pinned this week. Tap for a random pick.
          </span>
          <Shuffle className="size-4 shrink-0 text-black/30" />
        </button>
      ) : (
        <Link
          to="/bucketlist"
          className="mt-3 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-sm"
        >
          <Pin className="size-4 shrink-0 text-black/30" />
          <span className="min-w-0 flex-1 font-heading text-sm text-black/50">
            Nothing pinned this week. Pick something from your bucket list to pin here.
          </span>
        </Link>
      )}
      {opened && <BucketItemDetail key={opened.id} item={opened} onClose={() => setOpened(null)} />}
    </section>
  );
}
