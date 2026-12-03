import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Anchor,
  Feather,
  Hourglass,
  Moon,
  Palette,
  RefreshCw,
  Sprout,
  Sunrise,
  Waves,
  X,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { ICONS, ACCENT, MoodCard, MantraSheet } from "@/components/intention-picker";
import {
  MOODS,
  moodById,
  pickMantra,
  setTodayIntention,
  clearTodayIntention,
  useTodayIntention,
  type Mood,
  type MoodAccent,
  type MoodIcon,
} from "@/lib/mantras";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/intentions")({
  head: () => ({
    meta: [
      { title: "Intentions - Moongrove" },
      {
        name: "description",
        content:
          "Pick how you're feeling, or the feeling you want to shift into, and carry a matching mantra for the day.",
      },
      { property: "og:title", content: "Intentions - Moongrove" },
      {
        property: "og:description",
        content: "Choose a mood and carry a mantra for the day.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: IntentionsPage,
});

function IntentionsPage() {
  const intention = useTodayIntention();
  const carriedMood = intention ? moodById(intention.moodId) : null;
  const [picking, setPicking] = useState<Mood | null>(null);

  return (
    <AppShell title="Intentions">
      <div className="mt-2 w-full max-w-2xl pb-4">
        {intention && carriedMood ? (
          <CarriedCard
            mood={carriedMood}
            mantra={intention.mantra}
            onChange={() => clearTodayIntention()}
          />
        ) : (
          <p className="font-serif text-sm text-muted-foreground">
            Pick the intention you want to grow into today
and I'll give you a mantra to carry.
          </p>
        )}

        <p className="mt-7 font-heading text-[11px] tracking-[0.12em] text-[#928e9d]">
          {intention ? "Choose a different intention" : "My intentions"}
        </p>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {MOODS.map((mood) => (
            <MoodCard
              key={mood.id}
              mood={mood}
              active={intention?.moodId === mood.id}
              onClick={() => setPicking(mood)}
            />
          ))}
        </div>
      </div>

      {picking && (
        <MantraSheet
          mood={picking}
          onCarry={(mantra) => {
            setTodayIntention(picking.id, mantra);
            setPicking(null);
          }}
          onClose={() => setPicking(null)}
        />
      )}
    </AppShell>
  );
}

/** The feeling the user is carrying today, shown as a gentle gradient hero. */
function CarriedCard({
  mood,
  mantra,
  onChange,
}: {
  mood: Mood;
  mantra: string;
  onChange: () => void;
}) {
  const Icon = ICONS[mood.icon];
  return (
    <div className="mg-hero rounded-3xl px-6 py-7 text-center shadow-sm">
      <span
        className={cn(
          "mx-auto grid size-11 place-items-center rounded-full",
          ACCENT[mood.accent].chip,
        )}
      >
        <Icon className="size-5" strokeWidth={2} />
      </span>
      <p className="mt-3 font-heading text-[11px] tracking-[0.12em] text-[#4a3d63]/70">
        Today you're carrying
      </p>
      <p className="mt-2 font-display text-2xl leading-snug text-[#201b2f]">
        "{mantra}"
      </p>
      <p className="mt-3 font-serif text-sm text-[#4a3d63]/70">{mood.name}</p>
      <button
        type="button"
        onClick={onChange}
        className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-white/70 px-4 py-2 font-heading text-xs tracking-wide text-[#4a3d63] shadow-sm transition-colors hover:bg-white"
      >
        <RefreshCw className="size-3.5" strokeWidth={2.5} />
        Choose a new one
      </button>
    </div>
  );
}

