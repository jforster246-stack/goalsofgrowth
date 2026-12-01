import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Pin } from "lucide-react";
import { listBucketList } from "@/lib/bucketlist.functions";
import { isPinActive } from "@/lib/bucket-pin";

/** Bucket list items pinned this week, shown on the home page. */
export function PinnedBucketCard() {
  const list = useServerFn(listBucketList);
  const { data } = useQuery({ queryKey: ["bucket-list"], queryFn: () => list() });
  const pinned = (data ?? []).filter((i) => !i.done && isPinActive(i.pinned_at));
  if (!data) return null;
  if (!pinned.length)
    return (
      <section>
        <p className="font-heading text-[11px] tracking-[0.12em] text-[#928e9d]">
          Bucket list pin
        </p>
        <Link
          to="/bucketlist"
          className="mt-3 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-sm"
        >
          <Pin className="size-4 shrink-0 text-black/30" />
          <span className="min-w-0 flex-1 font-heading text-sm text-black/50">
            Nothing pinned this week. Pick something from your bucket list to pin here.
          </span>
        </Link>
      </section>
    );
  return (
    <section>
      <p className="font-heading text-[11px] tracking-[0.12em] text-[#928e9d]">
        Pinned from your bucket list this week
      </p>
      <ul className="mt-3 space-y-2">
        {pinned.map((i) => (
          <li key={i.id}>
            <Link
              to="/bucketlist"
              className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-sm"
            >
              <Pin className="size-4 shrink-0 fill-current text-primary" />
              <span className="min-w-0 flex-1 font-heading text-base leading-tight text-[#201b2f] [overflow-wrap:anywhere]">
                {i.title}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
