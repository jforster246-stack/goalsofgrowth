/**
 * Intentions — pick how you're feeling (or the feeling you want to shift into)
 * and carry a matching mantra for the day. The chosen intention is kept in
 * localStorage, keyed to the calendar day, so it persists across reloads and
 * quietly resets each morning. Mirrors the focus-timer live-store pattern.
 */
import { useSyncExternalStore } from "react";

export type MoodAccent =
  | "sky"
  | "plum"
  | "gold"
  | "rose"
  | "sage"
  | "star"
  | "clay"
  | "olive";

export type MoodIcon =
  | "waves"
  | "moon"
  | "sunrise"
  | "palette"
  | "anchor"
  | "feather"
  | "hourglass"
  | "sprout";

export type Mood = {
  /** Stable key used for storage and icon lookup. */
  id: string;
  /** The feeling, as shown on the card. */
  name: string;
  /** A soft two-or-three word cue under the name. */
  cue: string;
  accent: MoodAccent;
  icon: MoodIcon;
  mantras: readonly string[];
};

export const MOODS: readonly Mood[] = [
  {
    id: "self-trust",
    name: "Self-trust",
    cue: "Knowing who you are, what you like, what you want and trusting your own decisions.",
    accent: "sky",
    icon: "anchor",
    mantras: [
      "I know what is right for me.",
      "My choices are mine to make, and I trust them.",
      "I don't need anyone else to agree for me to be sure.",
      "I listen to myself first.",
      "I am allowed to change my mind and still trust myself.",
    ],
  },
  {
    id: "self-acceptance",
    name: "Self-acceptance",
    cue: "Feeling comfortable in your appearance, personality and individuality without comparing yourself to other women.",
    accent: "rose",
    icon: "palette",
    mantras: [
      "There is no one I need to be but me.",
      "Her beauty takes nothing away from mine.",
      "I am at home in my body.",
      "My quirks are part of what makes me, me.",
      "I am enough exactly as I am today.",
    ],
  },
  {
    id: "confidence",
    name: "Confidence",
    cue: "Being able to express yourself, take up space and do things without worrying about how you're perceived.",
    accent: "gold",
    icon: "sunrise",
    mantras: [
      "I am allowed to take up space.",
      "My voice deserves to be heard.",
      "What others think of me is not my business.",
      "I can feel nervous and do it anyway.",
      "I show up as myself, fully and unapologetically.",
    ],
  },
  {
    id: "inner-peace",
    name: "Inner peace",
    cue: "Not analysing every interaction, questioning yourself or needing reassurance that everything is okay.",
    accent: "plum",
    icon: "waves",
    mantras: [
      "I don't need to replay it; it's already done.",
      "I can be okay without being told I'm okay.",
      "Not every moment needs to be analysed.",
      "I let this thought pass and come back to calm.",
      "I am safe, and everything is okay right now.",
    ],
  },
  {
    id: "independence",
    name: "Independence",
    cue: "Having your own interests, passions, friendships and experiences that make you feel fulfilled.",
    accent: "sage",
    icon: "sprout",
    mantras: [
      "My life is full because of what I bring to it.",
      "I make time for the things that light me up.",
      "I am building a life that is entirely my own.",
      "My happiness doesn't depend on anyone else.",
      "I say yes to experiences that feed my soul.",
    ],
  },
  {
    id: "presence",
    name: "Presence",
    cue: "Spending less time inside your head and more time actually enjoying what's happening around you.",
    accent: "clay",
    icon: "feather",
    mantras: [
      "I am here, right now, and that is enough.",
      "I come out of my head and into this moment.",
      "I notice what I can see, hear and feel.",
      "This moment is worth enjoying.",
      "I let life happen and I'm part of it.",
    ],
  },
];

export function moodById(id: string): Mood | undefined {
  return MOODS.find((m) => m.id === id);
}

/** A random mantra from the mood, avoiding `exclude` when another option exists. */
export function pickMantra(mood: Mood, exclude?: string): string {
  const pool = mood.mantras.filter((m) => m !== exclude);
  const from = pool.length > 0 ? pool : mood.mantras;
  return from[Math.floor(Math.random() * from.length)] ?? mood.mantras[0]!;
}

/** Today as a local YYYY-MM-DD key, matching the rest of the app. */
function todayKey(): string {
  return new Date().toLocaleDateString("en-CA");
}

export type Intention = { moodId: string; mantra: string };

const KEY = "gog-intention";
const EVENT = "gog-intention-change";

type Stored = Intention & { date: string };

function readRaw(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function parse(raw: string | null): Intention | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Stored;
    if (parsed.date !== todayKey() || !moodById(parsed.moodId)) return null;
    return { moodId: parsed.moodId, mantra: parsed.mantra };
  } catch {
    return null;
  }
}

/** The intention carried for today, or null if none is set for the current day. */
export function getTodayIntention(): Intention | null {
  return parse(readRaw());
}

// useSyncExternalStore needs a *stable* snapshot: return the same object
// reference while the stored value is unchanged, or it loops forever.
let snapRaw: string | null = null;
let snapValue: Intention | null = null;
let snapReady = false;

function getSnapshot(): Intention | null {
  const raw = readRaw();
  if (snapReady && raw === snapRaw) return snapValue;
  snapRaw = raw;
  snapValue = parse(raw);
  snapReady = true;
  return snapValue;
}

export function setTodayIntention(moodId: string, mantra: string) {
  try {
    const value: Stored = { moodId, mantra, date: todayKey() };
    localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    /* private mode — still apply for this session */
  }
  notify();
}

export function clearTodayIntention() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  notify();
}

function notify() {
  try {
    window.dispatchEvent(new Event(EVENT));
  } catch {
    /* no window (SSR) */
  }
}

/** Live today's intention — re-renders when it's set, changed or cleared. */
export function useTodayIntention(): Intention | null {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener(EVENT, cb);
      return () => window.removeEventListener(EVENT, cb);
    },
    getSnapshot,
    () => null,
  );
}
