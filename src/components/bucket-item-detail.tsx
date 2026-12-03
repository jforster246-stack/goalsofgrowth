import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, Pencil, Pin, Timer, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Motif } from "@/components/motif-icons";
import { useAppShell } from "@/components/app-shell-context";
import { motifFor } from "@/lib/bucket-motif";
import { isPinActive } from "@/lib/bucket-pin";
import { useFocusTimerEnabled } from "@/lib/focus-timer";
import { deleteBucketListItem, updateBucketListItem } from "@/lib/bucketlist.functions";

export type BucketItem = {
  id: string;
  title: string;
  done: boolean;
  done_at: string | null;
  created_at: string;
  pinned_at: string | null;
};

/** Shared item options for the list, random picks, Home and quick search. */
export function BucketItemDetail({ item, onClose, initiallyEditing = false, pinToHome = false }: {
  item: BucketItem;
  onClose: () => void;
  initiallyEditing?: boolean;
  pinToHome?: boolean;
}) {
  const qc = useQueryClient();
  const { celebrate, openTimer } = useAppShell();
  const focusEnabled = useFocusTimerEnabled();
  const update = useServerFn(updateBucketListItem);
  const remove = useServerFn(deleteBucketListItem);
  const [editing, setEditing] = useState(initiallyEditing);
  const [draft, setDraft] = useState(item.title);
  const [current, setCurrent] = useState(item);
  const refresh = () => qc.invalidateQueries({ queryKey: ["bucket-list"] });
  const save = useMutation({
    mutationFn: (values: { title?: string; done?: boolean; pinned?: boolean }) => update({ data: { id: item.id, ...values } }),
    onSuccess: async (_result, values) => {
      setCurrent((previous) => ({ ...previous,
        ...(values.title !== undefined ? { title: values.title } : {}),
        ...(values.done !== undefined ? { done: values.done, done_at: values.done ? new Date().toISOString() : null } : {}),
        ...(values.pinned !== undefined ? { pinned_at: values.pinned ? new Date().toISOString() : null } : {}),
      }));
      if (values.done) celebrate();
      await refresh();
      if (values.title !== undefined) setEditing(false);
      if (pinToHome && values.pinned) onClose();
    },
  });
  const del = useMutation({
    mutationFn: () => remove({ data: { id: item.id } }),
    onSuccess: async () => { await refresh(); onClose(); },
  });
  const busy = save.isPending || del.isPending;
  return (
    <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
      <DialogContent className="max-h-[90dvh] max-w-[calc(100%-2rem)] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit bucket list item" : current.title}</DialogTitle>
          <DialogDescription>{editing ? "Bucket List 2027" : current.done && current.done_at ? `Done ${new Date(current.done_at).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}` : "Bucket List 2027"}</DialogDescription>
        </DialogHeader>
        {editing ? (
          <form className="space-y-4" onSubmit={(event) => {
            event.preventDefault();
            if (draft.trim() && !busy) save.mutate({ title: draft.trim() });
          }}>
            <label htmlFor="bucket-item-title" className="text-sm font-medium">Item</label>
            <Textarea id="bucket-item-title" autoFocus value={draft} maxLength={300} disabled={busy}
              onChange={(event) => setDraft(event.target.value)} className="min-h-32 [overflow-wrap:anywhere]" />
            <Button type="button" variant="ghost" disabled={busy} onClick={() => del.mutate()} className="text-destructive hover:text-destructive">
              <Trash2 /> {del.isPending ? "Deleting…" : "Delete item"}
            </Button>
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" disabled={busy} onClick={() => { setDraft(current.title); setEditing(false); save.reset(); }}>Cancel</Button>
              <Button type="submit" disabled={busy || !draft.trim()}>{save.isPending ? "Saving…" : "Save changes"}</Button>
            </DialogFooter>
          </form>
        ) : (
          <>
            <Motif id={motifFor(item.id)} className="mx-auto my-3 size-16 text-primary" />
            <div className="flex justify-center gap-2">
              <Button variant="ghost" size="icon" title="Edit item" aria-label="Edit item" disabled={busy} onClick={() => setEditing(true)}><Pencil /></Button>
              <Button variant="ghost" size="icon" title="Delete item" aria-label="Delete item" disabled={busy} onClick={() => del.mutate()} className="text-destructive hover:text-destructive"><Trash2 /></Button>
            </div>
            {!pinToHome && <Button variant="outline" disabled={busy} onClick={() => save.mutate({ pinned: !isPinActive(current.pinned_at) })}>
              <Pin /> {isPinActive(current.pinned_at) ? "Unpin this week" : "Pin this week"}
            </Button>}
            <div className="flex gap-2">
              {focusEnabled && <Button variant="secondary" className="flex-1" disabled={busy} onClick={() => {
                openTimer({ title: current.title, subtitle: "Bucket List 2027", onComplete: () => save.mutate({ done: true }) });
                onClose();
              }}><Timer /> Timer</Button>}
              {pinToHome ? (
                <Button className="h-auto min-h-9 min-w-0 flex-1 whitespace-normal" disabled={busy} onClick={() => save.mutate({ pinned: true })}>
                  <Pin /> Pin to home for a week
                </Button>
              ) : <Button className="flex-1" disabled={busy} onClick={() => save.mutate({ done: !current.done })}><Check /> {current.done ? "Untick" : "Tick off"}</Button>}
            </div>
          </>
        )}
        {save.isError && <p role="alert" className="text-sm text-destructive">Couldn’t save your changes. Please try again.</p>}
        {del.isError && <p role="alert" className="text-sm text-destructive">Couldn’t delete your item. Please try again.</p>}
      </DialogContent>
    </Dialog>
  );
}