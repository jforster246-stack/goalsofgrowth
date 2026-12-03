import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, Search } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BucketItemDetail } from "@/components/bucket-item-detail";
import { Motif } from "@/components/motif-icons";
import { useAppShell } from "@/components/app-shell-context";
import { listBucketList, updateBucketListItem } from "@/lib/bucketlist.functions";
import { filterBucketListItems } from "@/lib/bucket-list-groups";
import { motifFor } from "@/lib/bucket-motif";
import { cn } from "@/lib/utils";

const KEY = ["bucket-list"];

type Item = {
  id: string;
  title: string;
  done: boolean;
  done_at: string | null;
  created_at: string;
  pinned_at: string | null;
};

/** Search and complete any bucket list item without leaving the current page. */
export function BucketQuickFind({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const qc = useQueryClient();
  const { celebrate } = useAppShell();
  const list = useServerFn(listBucketList);
  const update = useServerFn(updateBucketListItem);
  const [opened, setOpened] = useState<Item | null>(null);
  const [search, setSearch] = useState("");
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: KEY,
    queryFn: () => list(),
    enabled: open,
  });

  const toggleM = useMutation({
    mutationFn: (v: { id: string; done: boolean }) => update({ data: v }),
    onSuccess: (_result, v) => {
      if (v.done) celebrate();
      qc.invalidateQueries({ queryKey: KEY });
    },
  });

  const items = (data ?? []) as Item[];
  const matches = filterBucketListItems(items, search);
  const changeOpen = (next: boolean) => {
    if (!next) setSearch("");
    onOpenChange(next);
  };

  return (
    <>
    <Dialog open={open && !opened} onOpenChange={changeOpen}>
      <DialogContent className="flex max-h-[85dvh] max-w-[calc(100%-2rem)] flex-col overflow-hidden rounded-3xl sm:max-w-xl">
        <DialogHeader className="pr-6">
          <DialogTitle>Find a bucket list item</DialogTitle>
          <DialogDescription>Bucket List 2027</DialogDescription>
        </DialogHeader>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            autoFocus
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search all bucket list items"
            placeholder="Search your bucket list…"
            className="h-11 rounded-xl pl-10"
          />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {isPending ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Loading your bucket list…</p>
          ) : isError ? (
            <div className="py-8 text-center">
              <p className="text-sm text-muted-foreground">Your bucket list couldn’t be loaded.</p>
              <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => refetch()}>
                Try again
              </Button>
            </div>
          ) : matches.length ? (
            <ul aria-label="Bucket list search results" className="space-y-2">
              {matches.map((item) => {
                const pending = toggleM.isPending && toggleM.variables?.id === item.id;
                return (
                  <li key={item.id}>
                    <div className="flex w-full items-center gap-3 rounded-2xl bg-card px-3 py-2.5 text-left shadow-sm ring-1 ring-border transition-colors hover:bg-muted/50 disabled:opacity-60"
                    >
                      <span className="tile-pink grid size-10 shrink-0 place-items-center rounded-xl text-foreground">
                        <Motif id={motifFor(item.id)} className="size-5" />
                      </span>
                      <Button variant="ghost" onClick={() => setOpened(item)} aria-label={`Open ${item.title}`}
                        className={cn("h-auto min-w-0 flex-1 justify-start whitespace-normal px-0 text-left font-heading text-base font-normal leading-tight [overflow-wrap:anywhere]", item.done && "text-muted-foreground line-through")}>
                        {item.title}
                      </Button>
                      <Button size="icon" variant={item.done ? "default" : "secondary"}
                        disabled={pending} onClick={() => toggleM.mutate({ id: item.id, done: !item.done })}
                        aria-label={item.done ? `Untick ${item.title}` : `Tick ${item.title}`}>
                        <Check className="size-5" strokeWidth={2.5} />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">
              {items.length ? "No bucket list items match your search." : "Your bucket list is empty."}
            </p>
          )}
        </div>
        {toggleM.isError && <p role="alert" className="text-sm text-destructive">Couldn’t update that item. Please try again.</p>}
      </DialogContent>
    </Dialog>
    {opened && <BucketItemDetail key={opened.id} item={opened} onClose={() => setOpened(null)} />}
    </>
  );
}
