import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
} from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ChevronLeft, ChevronRight, Grid3X3 } from "lucide-react";
import { useMemo, useState } from "react";
import { listHabitMonth, listHabitRange, toggleHabit } from "@/lib/habits.functions";
import { localToday } from "@/components/goal-ui";
import { Motif } from "@/components/motif-icons";
import { Loading } from "@/components/loading";
import { cn } from "@/lib/utils";
import { HABIT_AREAS } from "@/lib/habit-areas";

/** Habits grouped by area of life in the fixed area order; unsorted ones last. */
function groupByArea<T extends { area?: string | null }>(habits: T[]) {
  const groups = HABIT_AREAS.map((a) => ({
    key: a.key as string,
    label: a.label as string,
    habits: habits.filter((h) => h.area === a.key),
  }));
  const known = new Set<string>(HABIT_AREAS.map((a) => a.key));
  groups.push({
    key: "other",
    label: "Other",
    habits: habits.filter((h) => !h.area || !known.has(h.area)),
  });
  return groups.filter((g) => g.habits.length > 0);
}

const TIME_TEXT: Record<string, string> = {
  morning: "text-gold-deep",
  afternoon: "text-clay-deep",
  evening: "text-olive",
};

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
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
function monthKey(offset: number): string {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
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

/** The habit's icon + name for the left column. */
function HabitLabel({
  icon,
  name,
  full = false,
}: {
  icon: string | null;
  name: string;
  full?: boolean;
}) {
  return (
    <span className={cn("flex items-start gap-1.5", !full && "w-28 sm:w-40")}>
      {icon ? <Motif id={icon} className="size-4 shrink-0 text-olive" /> : null}
      <span className="font-serif text-xs leading-snug text-black/70 [overflow-wrap:anywhere]">
        {name}
      </span>
    </span>
  );
}

/** A tinted, tappable completion cell — a star that fills in when done. */
function DayDot({
  done,
  time,
  isToday,
  big = false,
  disabled,
  onClick,
  label,
}: {
  done: boolean;
  time: string;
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
      className="grid place-items-center p-px enabled:cursor-pointer disabled:cursor-default"
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className={cn(
          "transition-colors",
          big ? "size-8 sm:size-9" : "size-5",
          done ? (TIME_TEXT[time] ?? "text-olive") : "text-black/[0.12]",
          !big && isToday && "rounded-full ring-1 ring-focus",
          disabled && !done && "opacity-40",
        )}
      >
        <path
          fill="currentColor"
          d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"
        />
      </svg>
    </button>
  );
}

/**
 * Habit tracker with a Month or Week view. One row per habit, one dot per day;
 * tap any past day to tick it off or undo it.
 */
export function HabitMonthGrid() {
  const [view, setView] = useState<"month" | "week">("month");
  const [monthOffset, setMonthOffset] = useState(0);
  const [weekOffset, setWeekOffset] = useState(0);
  const queryClient = useQueryClient();

  const toggle = useMutation({
    mutationFn: (v: { id: string; date: string; done: boolean }) =>
      toggleHabit({ data: { id: v.id, done: v.done, today: v.date } }),
    onSuccess: () => {
      for (const key of [
        ["habit-month"],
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
          {(["week", "month"] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              className={cn(
                "rounded-full px-3 py-1 transition-colors",
                view === v ? "bg-white text-olive shadow-sm" : "text-black/45",
              )}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {view === "month" ? (
        <MonthView offset={monthOffset} setOffset={setMonthOffset} toggle={toggle} />
      ) : (
        <WeekView offset={weekOffset} setOffset={setWeekOffset} toggle={toggle} />
      )}

      <p className="mt-2 font-serif text-xs text-black/40">
        Tap any past day to tick it off or undo it — today's column is framed. Cells are coloured by
        time of day: gold morning, clay afternoon, green evening.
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

function MonthView({
  offset,
  setOffset,
  toggle,
}: {
  offset: number;
  setOffset: (fn: (o: number) => number) => void;
  toggle: Toggle;
}) {
  const month = monthKey(offset);
  const fetchMonth = useServerFn(listHabitMonth);
  const { data, isPending } = useQuery({
    queryKey: ["habit-month", month],
    queryFn: () => fetchMonth({ data: { month } }),
  });

  const today = localToday();
  const [year, mon] = month.split("-").map(Number) as [number, number];
  const label = `${MONTH_NAMES[mon - 1]} ${year}`;
  const isCurrentMonth = month === today.slice(0, 7);
  const todayDay = isCurrentMonth ? Number(today.slice(8, 10)) : null;

  return (
    <>
      <NavBar
        label={label}
        onPrev={() => setOffset((o) => o - 1)}
        onNext={() => setOffset((o) => o + 1)}
        nextDisabled={offset >= 0}
      />
      <div className="mt-3 overflow-x-auto rounded-2xl bg-white p-4 shadow-sm">
        {isPending || !data ? (
          <Loading />
        ) : data.habits.length === 0 ? (
          <p className="py-4 text-center font-serif text-sm text-black/40">
            No habits to track yet.
          </p>
        ) : (
          <table className="w-full border-separate border-spacing-x-0.5 border-spacing-y-1">
            <thead>
              <tr>
                <th className="sticky left-0 bg-white" />
                {Array.from({ length: data.days }, (_, i) => i + 1).map((day) => (
                  <th
                    key={day}
                    className={cn(
                      "min-w-4 text-center font-mono text-[10px] font-normal",
                      day === todayDay ? "text-focus" : "text-black/35",
                    )}
                  >
                    {day}
                  </th>
                ))}
                <th className="pl-1 text-right font-mono text-[10px] font-normal text-black/35">
                  Σ
                </th>
              </tr>
            </thead>
            <tbody>
              {groupByArea([...data.habits].sort((a, b) => b.days.length - a.days.length)).flatMap(
                (group) => [
                  <tr key={`area-${group.key}`}>
                    <td
                      colSpan={data.days + 2}
                      className="sticky left-0 bg-white pt-3 font-heading text-xs text-olive"
                    >
                      {group.label}
                    </td>
                  </tr>,
                  ...group.habits.map((habit) => {
                    const done = new Set(habit.days);
                    return (
                      <tr key={habit.id}>
                        <td className="sticky left-0 bg-white pr-2">
                          <HabitLabel icon={habit.icon} name={habit.name} />
                        </td>
                        {Array.from({ length: data.days }, (_, i) => i + 1).map((day) => {
                          const isFuture = isCurrentMonth && todayDay !== null && day > todayDay;
                          const date = `${month}-${pad(day)}`;
                          return (
                            <td key={day}>
                              <DayDot
                                done={done.has(day)}
                                time={habit.time_of_day}
                                isToday={day === todayDay}
                                disabled={isFuture || toggle.isPending}
                                onClick={() =>
                                  toggle.mutate({ id: habit.id, date, done: !done.has(day) })
                                }
                                label={`${habit.name}, ${date}`}
                              />
                            </td>
                          );
                        })}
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

function WeekView({
  offset,
  setOffset,
  toggle,
}: {
  offset: number;
  setOffset: (fn: (o: number) => number) => void;
  toggle: Toggle;
}) {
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
  const sorted = data ? [...data.habits].sort((a, b) => b.days.length - a.days.length) : [];

  return (
    <>
      <NavBar
        label={label}
        onPrev={() => setOffset((o) => o - 1)}
        onNext={() => setOffset((o) => o + 1)}
        nextDisabled={offset >= 0}
      />
      <div className="mt-3 rounded-2xl bg-white p-4 shadow-sm sm:p-5">
        {isPending || !data ? (
          <Loading />
        ) : data.habits.length === 0 ? (
          <p className="py-4 text-center font-serif text-sm text-black/40">
            No habits to track yet.
          </p>
        ) : (
          <div className="relative">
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
            {groupByArea(sorted).map((group) => (
              <div key={group.key}>
                <p className="pt-3 font-heading text-xs text-olive">{group.label}</p>
                {group.habits.map((habit, ri) => {
                  const done = new Set(habit.days);
                  return (
                    <div
                      key={habit.id}
                      className={cn(
                        "flex items-center py-1.5 sm:py-2",
                        ri < group.habits.length - 1 && "border-b border-black/10",
                      )}
                    >
                      <div className="min-w-0 flex-1 pr-3">
                        <HabitLabel icon={habit.icon} name={habit.name} full />
                      </div>
                      <div className="grid w-[196px] shrink-0 grid-cols-7 sm:w-[266px]">
                        {dates.map((date) => {
                          const isFuture = date > today;
                          return (
                            <div key={date} className="flex justify-center">
                              <DayDot
                                done={done.has(date)}
                                time={habit.time_of_day}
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
            <div key={date} className="flex flex-col items-center gap-1">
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
                  "relative grid h-11 w-6 place-items-center overflow-hidden rounded-full bg-black/[0.06] font-mono text-[11px]",
                  isToday && "ring-2 ring-focus ring-offset-1",
                  future && "opacity-40",
                )}
              >
                {/* Fills from the bottom as more habits are ticked off that day. */}
                <span
                  aria-hidden
                  className="absolute inset-x-0 bottom-0 bg-olive transition-[height] duration-500"
                  style={{ height: `${frac * 100}%` }}
                />
                <span
                  className={cn(
                    "relative",
                    frac >= 0.5 ? "text-white" : count > 0 ? "text-olive" : "text-black/30",
                  )}
                >
                  {future ? "" : count}
                </span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
