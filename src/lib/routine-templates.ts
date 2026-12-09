/**
 * Ready-made routines a user can add to their own list with one tap.
 *
 * These are static starters, not database rows: the Routines page offers each
 * one whose title the user hasn't already used, and adding it creates a real
 * checklist (plus its items) in the user's own account via the usual server
 * functions, so it behaves exactly like a routine they built by hand.
 */
export type RoutineTemplate = {
  id: string;
  title: string;
  blurb: string;
  items: readonly string[];
};

export const ROUTINE_TEMPLATES: readonly RoutineTemplate[] = [
  {
    id: "weekly-reflection",
    title: "Weekly reflection",
    blurb:
      "A gentle check-in with yourself, questions to sit with rather than tasks to do. Tick each once you've thought it through, then reset the list next week.",
    items: [
      // Settling in
      "Where did I feel most like myself this week?",
      "When was I calm and composed, and when did I lose that?",
      "Did I keep the small promises I made to myself?",
      // Self-trust and confidence
      "What did I decide and stick with, without going back on it?",
      "Where did I reach for reassurance I didn't really need?",
      "Was I kind to myself when something didn't go to plan?",
      // Peace and presence
      "When was I most present, and what helped me get there?",
      "What kept pulling me out of the moment?",
      // Independence and identity
      "What did I do purely because I wanted to?",
      "What did I learn about what I genuinely like or dislike?",
      // Connection
      "Who did I spend meaningful time with?",
      "Did I reach out and initiate, or wait to be invited?",
      // Creativity and curiosity
      "What did I make, try, or notice that I enjoyed?",
      "What am I curious about right now?",
      // Body and rest
      "How did my body feel this week, and did I move it kindly?",
      "Did I actually rest, or just stop?",
      // Looking ahead
      "What do I want more of next week?",
      "What can I stop over-thinking or let go of?",
      "What am I most grateful for from this week?",
    ],
  },
];
