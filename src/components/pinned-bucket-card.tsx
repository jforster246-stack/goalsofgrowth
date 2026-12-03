import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ChevronRight, Pin, Shuffle, X } from "lucide-react";
import { listBucketList } from "@/lib/bucketlist.functions";
import { isPinActive } from "@/lib/bucket-pin";
import { moodById, useTodayIntention } from "@/lib/mantras";
import { cn } from "@/lib/utils";
import { BucketItemDetail, type BucketItem } from "@/components/bucket-item-detail";
import { Button } from "@/components/ui/button";

const KEY = ["bucket-list"];
const CARD = "flex h-auto w-full items-center justify-start gap-4 whitespace-normal rounded-3xl px-5 py-4 text-left shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-transparent";

/** Home's bucket list pin: tapping the empty card draws a random item. */
export function PinnedBucketCard() {
  const intention = useTodayIntention();
  const hasIntention = intention && moodById(intention.moodId);
  const cardClass = cn(CARD, hasIntention ? "mg-hero" : "bg-card hover:bg-card");
  const iconClass = cn("grid size-10 shrink-0 place-items-center rounded-full text-foreground", hasIntention ? "bg-card/70" : "mg-chip text-olive");
  const list = useServerFn(listBucketList);
  const { data } = useQuery({ queryKey: KEY, queryFn: () => list() });
  const [opened, setOpened] = useState<BucketItem | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const items = data ?? [];
  const pinned = items.filter((item) => !item.done && isPinActive(item.pinned_at));
  const chosenItem = items.find((item) => item.id === chosen && !item.done && !pinned.some((pin) => pin.id === item.id)) ?? null;

  const surprise = () => {
    const active = items.filter((item) => !item.done);
    const pool = active.length ? active : items;
    const others = pool.length > 1 ? pool.filter((item) => item.id !== chosen) : pool;
    const pick = others[Math.floor(Math.random() * others.length)];
    if (pick) setChosen(pick.id);
  };

  if (!data) return null;

  const itemCard = (item: BucketItem, label: string) => (
    <Button type="button" variant="ghost" className={cardClass} aria-label={`Open ${item.title}`} onClick={() => setOpened(item)}>
      <span className={iconClass}><Pin className="size-5" strokeWidth={2} /></span>
      <span className="min-w-0 flex-1">
        <span className="block font-heading text-[11px] text-muted-foreground">{label}</span>
        <span className="mt-0.5 block font-display text-base leading-snug text-foreground [overflow-wrap:anywhere]">{item.title}</span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground/60" />
    </Button>
  );

  return (
    <section aria-label="Bucket list pin" className="space-y-2">
      {chosenItem && (
        <div>
          {itemCard(chosenItem, "Picked from your bucket list")}
          <div className="mt-1 flex justify-end gap-1">
            {items.length > 1 && <Button variant="ghost" size="icon" title="Try another" aria-label="Try another bucket list item" onClick={surprise}><Shuffle /></Button>}
            <Button variant="ghost" size="icon" title="Clear pick" aria-label="Clear bucket list pick" onClick={() => setChosen(null)}><X /></Button>
          </div>
        </div>
      )}
      {pinned.length ? (
        <ul className="space-y-2">
          {pinned.map((item) => <li key={item.id}>{itemCard(item, "Pinned from your bucket list this week")}</li>)}
        </ul>
      ) : !chosenItem && (
        <Button type="button" variant="ghost" asChild={!items.length} className={cardClass} onClick={items.length ? surprise : undefined}>
          {items.length ? <>
            <span className={iconClass}><Pin className="size-5" strokeWidth={2} /></span>
            <span className="min-w-0 flex-1">
              <span className="block font-heading text-[11px] text-muted-foreground">Bucket list pin</span>
              <span className="mt-0.5 block font-display text-base leading-snug text-foreground">Nothing pinned this week</span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-muted-foreground/60" />
          </> : <Link to="/bucketlist">
            <span className={iconClass}><Pin className="size-5" strokeWidth={2} /></span>
            <span className="min-w-0 flex-1">
              <span className="block font-heading text-[11px] text-muted-foreground">Bucket list pin</span>
              <span className="mt-0.5 block font-display text-base leading-snug text-foreground">Nothing pinned this week</span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-muted-foreground/60" />
          </Link>}
        </Button>
      )}
      {opened && <BucketItemDetail key={opened.id} item={opened} pinToHome={opened.id === chosenItem?.id} onClose={() => setOpened(null)} />}
    </section>
  );
}
