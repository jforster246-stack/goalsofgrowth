import { Motif } from "@/components/motif-icons";

/** Each yearly pillar's icon, drawn from the same motif set as habits. */
const PILLAR_ICONS: Record<string, string> = {
  "Self-Trust": "m010", // rooted tree
  "Self-Acceptance & Confidence": "m079", // stars
  "Inner Peace & Presence": "m057", // moon
  "Independence & Identity": "m052", // single flower
  "Relationships & Community": "m024", // heart
  "Creativity & Learning": "m007", // spiral
  "Health & Physical Wellbeing": "m034", // apple
  "Adventure & Life Foundations": "m078", // mountains
};

export function hasPillarIcon(title: string) {
  return Boolean(PILLAR_ICONS[title]);
}

export function PillarIcon({ title, className }: { title: string; className?: string }) {
  const id = PILLAR_ICONS[title];
  if (!id) return null;
  return (
    <span className="contents" data-pillar-icon={title}>
      <Motif id={id} {...(className ? { className } : {})} />
    </span>
  );
}
