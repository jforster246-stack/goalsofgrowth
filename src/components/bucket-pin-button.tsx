import { Pin, PinOff } from "lucide-react";
import { cn } from "@/lib/utils";

/** Pin (or unpin) a bucket list item to the home page for a week. */
export function PinButton({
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
