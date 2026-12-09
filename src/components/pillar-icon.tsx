import { ShieldCheck, Sparkles, Leaf, Fingerprint, HeartHandshake, Palette, HeartPulse, Compass, type LucideIcon } from "lucide-react";

/** Shared visual identities for the eight yearly pillars, without altering saved goals. */
const PILLAR_ICONS: Record<string, LucideIcon> = {
  "Self-Trust": ShieldCheck,
  "Self-Acceptance & Confidence": Sparkles,
  "Inner Peace & Presence": Leaf,
  "Independence & Identity": Fingerprint,
  "Relationships & Community": HeartHandshake,
  "Creativity & Learning": Palette,
  "Health & Physical Wellbeing": HeartPulse,
  "Adventure & Life Foundations": Compass,
};

export function hasPillarIcon(title: string) {
  return Boolean(PILLAR_ICONS[title]);
}

export function PillarIcon({ title, className }: { title: string; className?: string }) {
  const Icon = PILLAR_ICONS[title];
  return Icon ? <Icon className={className} strokeWidth={1.75} aria-hidden="true" data-pillar-icon={title} /> : null;
}
