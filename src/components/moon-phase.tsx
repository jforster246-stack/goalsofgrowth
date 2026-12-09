import { cn } from "@/lib/utils";

/**
 * A goal's progress as a waxing moon: new moon at 0%, first quarter at 50%,
 * full moon at 100%. The lit area fills with currentColor, so it picks up the
 * goal's accent colour from the parent.
 */
export function MoonPhase({ pct, className }: { pct: number; className?: string }) {
  const f = Math.max(0, Math.min(1, pct / 100));
  const r = 46;
  const b = r * Math.cos(Math.PI * f); // signed terminator half-width
  const lit = `M 50 ${50 - r} A ${r} ${r} 0 0 1 50 ${50 + r} A ${Math.abs(b).toFixed(2)} ${r} 0 0 ${b > 0 ? 0 : 1} 50 ${50 - r} Z`;
  return (
    <svg viewBox="0 0 100 100" className={cn("block", className)} aria-hidden>
      <circle cx="50" cy="50" r={r} fill="none" stroke="currentColor" strokeWidth="3" />
      {f > 0 && <path d={lit} fill="currentColor" />}
    </svg>
  );
}
