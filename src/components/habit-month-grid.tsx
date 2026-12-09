import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
} from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ChevronLeft, ChevronRight, Grid3X3 } from "lucide-react";
import { useMemo, useState } from "react";
import { listHabitRange, toggleHabit } from "@/lib/habits.functions";
import { habitWindowDates, TRACKER_WINDOW_DAYS } from "@/lib/habit-window";
import { localToday } from "@/components/goal-ui";
import { MoonPhase } from "@/components/home-cards";
import { Motif } from "@/components/motif-icons";
import { Loading } from "@/components/loading";
import { cn } from "@/lib/utils";
import {
  groupHabits,
  habitDisplayOrder,
  habitGroupOptions,
  type HabitGrouping,
} from "@/lib/habit-groups";
import { Button } from "@/components/ui/button";

type GroupingProps = { grouping: HabitGrouping; filter: string };

const HABIT_ROW_ACCENTS = [
  { idle: "border-sage/25 text-sage", done: "border-sage bg-sage" },
  { idle: "border-sky/25 text-sky", done: "border-sky bg-sky" },
  { idle: "border-gold/25 text-gold", done: "border-gold bg-gold" },
  { idle: "border-rose/25 text-rose", done: "border-rose bg-rose" },
  { idle: "border-plum/25 text-plum", done: "border-plum bg-plum" },
  { idle: "border-clay/25 text-clay", done: "border-clay bg-clay" },
  { idle: "border-olive/25 text-olive", done: "border-olive bg-olive" },
] as const;

type HabitRowAccent = (typeof HABIT_ROW_ACCENTS)[number];

/** Give rows different colours in display order, including across group breaks. */
function habitRowAccentMap<T extends { id: string }>(habits: T[]) {
  return new Map(
    habits.map((habit, index) => [
      habit.id,
      HABIT_ROW_ACCENTS[index % HABIT_ROW_ACCENTS.length]!,
    ]),
  );
}

const MONTH_ABBR = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const WEEK_LABELS = ["M", "T", "W", "T", "F", "S", "S"];

type Toggle = UseMutationResult<unknown, unknown, { id: string; date: string; done: boolean }>;

function pad(n: number) {
  return String(n).padStart(2, "0");
}
function weekDates(offset: number): string[] {
  const now = new Date();
  const dow = (now.getDay() + 6) % 7; // 0 = Monday
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dow + offset * 7);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  });
}

/** The row's colour, so the habit's icon matches its star boxes. */
function accentInk(accent: HabitRowAccent) {
  return accent.idle.split(" ").find((c) => c.startsWith("text-")) ?? "text-olive";
}

/** The habit's icon + name for the left column. */
function HabitLabel({
  icon,
  name,
  accent,
}: {
  icon: string | null;
  name: string;
  accent: HabitRowAccent;
}) {
  return (
    <span className="flex items-start gap-1.5 whitespace-nowrap">
      {icon ? (
        <Motif id={icon} className={cn("size-4 shrink-0", accentInk(accent))} />
      ) : null}
      <span className="font-serif text-xs leading-snug text-black/70">{name}</span>
    </span>
  );
}

/** A rounded completion box that fills with the row colour and reveals a star. */
function DayDot({
  done,
  accent,
  isToday,
  big = false,
  disabled,
  onClick,
  label,
}: {
  done: boolean;
  accent: HabitRowAccent;
  isToday: boolean;
  big?: boolean;
  disabled: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={label}
      aria-pressed={done}
      className={cn(
        "grid place-items-center rounded-md border transition-[background-color,border-color,transform] enabled:cursor-pointer enabled:hover:scale-105 disabled:cursor-default",
        big ? "size-8 sm:size-9" : "size-5 sm:size-6",
        done ? cn(accent.done, "text-white") : accent.idle,
        !big && isToday && "ring-1 ring-focus ring-offset-1",
        disabled && !done && "opacity-40",
      )}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className={cn("day-star", big ? "size-4 sm:size-5" : "size-3 sm:size-3.5", !done && "opacity-30")}
      >
        <path
          fill={done ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth={done ? 0 : 1.8}
          strokeLinejoin="round"
          d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"
        />
      </svg>
    </button>
  );
}

/**
 * Habit tracker with a 15-day or Week view. One coloured row per habit, one
 * star box per day; tap any past day to tick it off or undo it.
 */
export function HabitMonthGrid() {
  const [view, setView] = useState<"days" | "week">("days");
  const [daysOffset, setDaysOffset] = useState(0);
  const [weekOffset, setWeekOffset] = useState(0);
  const [grouping, setGrouping] = useState<HabitGrouping>("time");
  const [filter, setFilter] = useState("all");
  const queryClient = useQueryClient();

  const toggle = useMutation({
    mutationFn: (v: { id: string; date: string; done: boolean }) =>
      toggleHabit({ data: { id: v.id, done: v.done, today: v.date } }),
    onSuccess: () => {
      for (const key of [
        ["habit-range"],
        ["habits"],
        ["habit-streaks"],
        ["habit-history"],
        ["habit-stamp-bonus"],
        ["stamp-balance"],
      ]) {
        queryClient.invalidateQueries({ queryKey: key });
      }
    },
  }) as Toggle;

  return (
    <section>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Grid3X3 className="size-4 text-olive" strokeWidth={2} />
          <p className="font-heading text-sm text-olive">Tracker</p>
        </div>
        <div className="flex rounded-full bg-black/5 p-0.5 font-heading text-[11px]">
          {([
            { key: "week", label: "week" },
            { key: "days", label: `${TRACKER_WINDOW_DAYS} days` },
          ] as const).map((v) => (
            <button
              key={v.key}
              type="button"
              onClick={() => setView(v.key)}
              className={cn(
                "rounded-full px-3 py-1 transition-colors",
                view === v.key ? "bg-white text-olive shadow-sm" : "text-black/45",
              )}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <div className="flex gap-1 rounded-md bg-muted p-1" role="group" aria-label="Group habits by">
          {([{ key: "time", label: "Time of day" }, { key: "category", label: "Category" }] as const).map((option) => (
            <Button key={option.key} size="sm" variant={grouping === option.key ? "default" : "ghost"}
              aria-pressed={grouping === option.key}
              onClick={() => { setGrouping(option.key); setFilter("all"); }}>
              {option.label}
            </Button>
          ))}
        </div>
        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label={grouping === "time" ? "Filter by time of day" : "Filter by category"}
        >
          {[
            { key: "all", label: grouping === "time" ? "All times of day" : "All categories" },
            ...habitGroupOptions(grouping),
          ].map((option) => (
            <button
              key={option.key}
              type="button"
              aria-pressed={filter === option.key}
              onClick={() => setFilter(option.key)}
              className={cn(
                "rounded-full border px-3 py-1.5 font-heading text-xs transition-colors",
                filter === option.key
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {view === "days" ? (
        <WindowView offset={daysOffset} setOffset={setDaysOffset} toggle={toggle} grouping={grouping} filter={filter} />
      ) : (
        <WeekView offset={weekOffset} setOffset={setWeekOffset} toggle={toggle} grouping={grouping} filter={filter} />
      )}

      <p className="mt-2 font-serif text-xs text-black/40">
        Tap any past day to fill its star box or undo it — today's column is framed.
      </p>
    </section>
  );
}

function NavBar({
  label,
  onPrev,
  onNext,
  nextDisabled,
}: {
  label: string;
  onPrev: () => void;
  onNext: () => void;
  nextDisabled: boolean;
}) {
  return (
    <div className="mt-3 flex items-center justify-center gap-1">
      <button
        type="button"
        aria-label="Previous"
        onClick={onPrev}
        className="rounded-full bg-white p-1.5 shadow-sm transition-colors hover:bg-white/70"
      >
        <ChevronLeft className="size-4 text-olive" strokeWidth={2} />
      </button>
      <span className="min-w-36 text-center font-heading text-xs text-black/60">{label}</span>
      <button
        type="button"
        aria-label="Next"
        disabled={nextDisabled}
        onClick={onNext}
        className="rounded-full bg-white p-1.5 shadow-sm transition-colors hover:bg-white/70 disabled:opacity-40"
      >
        <ChevronRight className="size-4 text-olive" strokeWidth={2} />
      </button>
    </div>
  );
}

/**
 * The full tracker: the last 15 days, today in the last column. Paging back
 * shows the 15 days before those.
 */
function WindowView({
  offset,
  setOffset,
  toggle,
  grouping,
  filter,
}: {
  offset: number;
  setOffset: (fn: (o: number) => number) => void;
  toggle: Toggle;
} & GroupingProps) {
  const today = localToday();
  const dates = useMemo(() => habitWindowDates(today, offset), [today, offset]);
  const start = dates[0]!;
  const end = dates[dates.length - 1]!;

  const fetchRange = useServerFn(listHabitRange);
  const { data, isPending } = useQuery({
    queryKey: ["habit-range", start, end],
    queryFn: () => fetchRange({ data: { start, end } }),
  });

  const sorted = habitDisplayOrder(data?.habits ?? []);
  const groups = groupHabits(sorted, grouping, filter);
  const rowAccents = habitRowAccentMap(sorted);

  return (
    <>
      <NavBar
        label={`${dayLabel(start)} – ${dayLabel(end)}`}
        onPrev={() => setOffset((o) => o + 1)}
        onNext={() => setOffset((o) => Math.max(0, o - 1))}
        nextDisabled={offset <= 0}
      />
      <div className="mt-3 overflow-x-auto rounded-2xl bg-white p-4 shadow-sm">
        {isPending || !data ? (
          <Loading />
        ) : groups.length === 0 ? (
          <p className="py-4 text-center font-serif text-sm text-black/40">
            {data.habits.length === 0 ? "No habits to track yet." : "No habits in this group."}
          </p>
        ) : (
          <table className="w-full border-separate border-spacing-x-0.5 border-spacing-y-1">
            <thead>
              <tr>
                <th className="sticky left-0 w-px bg-white" />
                {dates.map((date) => (
                  <th
                    key={date}
                    className={cn(
                      "min-w-4 text-center font-mono text-[10px] font-normal",
                      date === today ? "text-focus" : "text-black/35",
                    )}
                  >
                    {Number(date.slice(8, 10))}
                  </th>
                ))}
                <th className="pl-1 text-right font-mono text-[10px] font-normal text-black/35">
                  Σ
                </th>
              </tr>
            </thead>
            <tbody>
              {groups.flatMap(
                (group) => [
                  <tr key={`time-${group.key}`}>
                    <td
                      colSpan={dates.length + 2}
                      className="sticky left-0 bg-white pt-3 font-heading text-xs text-olive"
                    >
                      {group.label}
                    </td>
                  </tr>,
                  ...group.habits.map((habit) => {
                    const done = new Set(habit.days);
                    const accent = rowAccents.get(habit.id) ?? HABIT_ROW_ACCENTS[0];
                    return (
                      <tr key={habit.id}>
                        <td className="sticky left-0 w-px bg-white pr-2">
                          <HabitLabel icon={habit.icon} name={habit.name} accent={accent} />
                        </td>
                        {dates.map((date) => (
                          <td key={date}>
                            <DayDot
                              done={done.has(date)}
                              accent={accent}
                              isToday={date === today}
                              disabled={toggle.isPending}
                              onClick={() =>
                                toggle.mutate({ id: habit.id, date, done: !done.has(date) })
                              }
                              label={`${habit.name}, ${date}`}
                            />
                          </td>
                        ))}
                        <td className="pl-1 text-right font-mono text-[10px] text-black/50">
                          {habit.days.length}
                        </td>
                      </tr>
                    );
                  }),
                ],
              )}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

/** "16 Nov" — day and short month, for the tracker's range label. */
function dayLabel(date: string) {
  return `${Number(date.slice(8, 10))} ${MONTH_ABBR[Number(date.slice(5, 7)) - 1]}`;
}

function WeekView({
  offset,
  setOffset,
  toggle,
  grouping,
  filter,
}: {
  offset: number;
  setOffset: (fn: (o: number) => number) => void;
  toggle: Toggle;
} & GroupingProps) {
  const dates = useMemo(() => weekDates(offset), [offset]);
  const start = dates[0]!;
  const end = dates[6]!;
  const today = localToday();

  const fetchRange = useServerFn(listHabitRange);
  const { data, isPending } = useQuery({
    queryKey: ["habit-range", start, end],
    queryFn: () => fetchRange({ data: { start, end } }),
  });

  const sm = Number(start.slice(5, 7));
  const em = Number(end.slice(5, 7));
  const label =
    sm === em
      ? `${Number(start.slice(8, 10))}–${Number(end.slice(8, 10))} ${MONTH_ABBR[sm - 1]}`
      : `${Number(start.slice(8, 10))} ${MONTH_ABBR[sm - 1]} – ${Number(end.slice(8, 10))} ${MONTH_ABBR[em - 1]}`;

  const todayIdx = dates.indexOf(today); // -1 when viewing another week
  const sorted = habitDisplayOrder(data?.habits ?? []);
  const groups = groupHabits(sorted, grouping, filter);
  const rowAccents = habitRowAccentMap(sorted);

  return (
    <>
      <NavBar
        label={label}
        onPrev={() => setOffset((o) => o - 1)}
        onNext={() => setOffset((o) => o + 1)}
        nextDisabled={offset >= 0}
      />
      <div className="mt-3 overflow-x-auto rounded-2xl bg-white p-4 shadow-sm sm:p-5">
        {isPending || !data ? (
          <Loading />
        ) : groups.length === 0 ? (
          <p className="py-4 text-center font-serif text-sm text-black/40">
            {data.habits.length === 0 ? "No habits to track yet." : "No habits in this group."}
          </p>
        ) : (
          <div className="relative min-w-max">
            {/* Today's column, framed from the header through the last row.
                Positioned as a fraction of the (responsive) day strip so it
                stays aligned at any width. */}
            {todayIdx >= 0 && (
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-0 right-0 w-[196px] sm:w-[266px]"
              >
                <div
                  className="absolute -top-1.5 -bottom-1.5 rounded-full border border-black/70"
                  style={{
                    left: `${(todayIdx / 7) * 100}%`,
                    width: `${100 / 7}%`,
                  }}
                />
              </div>
            )}

            {/* Header: "Habit" + the weekday initials for this week. */}
            <div className="flex items-center border-b border-black/10 pb-2">
              <div className="min-w-0 flex-1 font-serif text-sm text-black/70">Habit</div>
              <div className="grid w-[196px] shrink-0 grid-cols-7 sm:w-[266px]">
                {WEEK_LABELS.map((letter, i) => (
                  <div
                    key={i}
                    className={cn(
                      "text-center font-serif text-xs",
                      dates[i] === today ? "text-black/80" : "text-black/45",
                    )}
                  >
                    {letter}
                  </div>
                ))}
              </div>
            </div>

            {/* One row per habit, separated by a hairline. */}
            {groups.map((group) => (
              <div key={group.key}>
                <p className="pt-3 font-heading text-xs text-olive">{group.label}</p>
                {group.habits.map((habit, ri) => {
                  const done = new Set(habit.days);
                  const accent = rowAccents.get(habit.id) ?? HABIT_ROW_ACCENTS[0];
                  return (
                    <div
                      key={habit.id}
                      className={cn(
                        "flex items-center py-1.5 sm:py-2",
                        ri < group.habits.length - 1 && "border-b border-black/10",
                      )}
                    >
                      <div className="min-w-0 flex-1 pr-3">
                        <HabitLabel icon={habit.icon} name={habit.name} accent={accent} />
                      </div>
                      <div className="grid w-[196px] shrink-0 grid-cols-7 sm:w-[266px]">
                        {dates.map((date) => {
                          const isFuture = date > today;
                          return (
                            <div key={date} className="flex justify-center">
                              <DayDot
                                done={done.has(date)}
                                accent={accent}
                                isToday={date === today}
                                big
                                disabled={isFuture || toggle.isPending}
                                onClick={() =>
                                  toggle.mutate({
                                    id: habit.id,
                                    date,
                                    done: !done.has(date),
                                  })
                                }
                                label={`${habit.name}, ${date}`}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

const TRACKER_OPEN_KEY = "gog-habit-tracker-open";

/**
 * The compact tracker: one row of this week's days, each filling up as habits
 * are ticked off. "See full tracker" opens the per-habit week/month grid.
 */
export function HabitTracker() {
  const [open, setOpen] = useState(() => {
    try {
      return localStorage.getItem(TRACKER_OPEN_KEY) === "1";
    } catch {
      return false;
    }
  });
  const toggleOpen = () => {
    setOpen((o) => {
      try {
        localStorage.setItem(TRACKER_OPEN_KEY, o ? "0" : "1");
      } catch {
        /* private mode - just don't remember */
      }
      return !o;
    });
  };

  return (
    <section>
      <WeekStrip />
      <div className="mt-2 text-center">
        <button
          type="button"
          onClick={toggleOpen}
          aria-expanded={open}
          className="font-heading text-[11px] text-black/45 transition-colors hover:text-olive"
        >
          {open ? "Hide full tracker" : "See full tracker"}
        </button>
      </div>
      {open && (
        <div className="mt-4">
          <HabitMonthGrid />
        </div>
      )}
    </section>
  );
}

function WeekStrip() {
  const dates = useMemo(() => weekDates(0), []);
  const start = dates[0]!;
  const end = dates[6]!;
  const today = localToday();
  const fetchRange = useServerFn(listHabitRange);
  // Same key as the full tracker's current week, so they share one fetch.
  const { data } = useQuery({
    queryKey: ["habit-range", start, end],
    queryFn: () => fetchRange({ data: { start, end } }),
  });

  const habits = data?.habits ?? [];
  const total = habits.length;
  const counts = dates.map(
    (date) => habits.filter((h) => (h.days as string[]).includes(date)).length,
  );

  return (
    <div className="rounded-2xl bg-white px-3 py-3 shadow-sm">
      <div className="flex items-center justify-between px-1">
        <p className="font-heading text-xs text-olive">This week</p>
        <p className="font-mono text-[11px] text-black/40">
          {counts.reduce((a, b) => a + b, 0)} ticked
        </p>
      </div>
      <div className="mt-2 grid grid-cols-7 gap-1">
        {dates.map((date, i) => {
          const count = counts[i] ?? 0;
          const frac = total > 0 ? count / total : 0;
          const isToday = date === today;
          const future = date > today;
          return (
            <div key={date} className="flex flex-col items-center gap-2">
              <span
                className={cn(
                  "font-serif text-[11px]",
                  isToday ? "text-black/80" : "text-black/40",
                )}
              >
                {WEEK_LABELS[i]}
              </span>
              <span
                title={`${count} of ${total} habits`}
                className={cn(
                  "grid size-9 place-items-center rounded-full sm:size-11",
                  isToday && "ring-2 ring-focus ring-offset-1",
                  future && "opacity-40",
                )}
              >
                {/* A waxing moon: fills round as more habits are ticked off that day. */}
                <MoonPhase pct={frac * 100} className="size-9 text-olive sm:size-11" />
              </span>
              <span
                className={cn(
                  "font-mono text-[11px]",
                  count > 0 ? "text-olive" : "text-black/30",
                )}
              >
                {future ? "" : count}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
