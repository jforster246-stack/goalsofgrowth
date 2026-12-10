import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { makeStepOwner } from "@/lib/step-owners";

const ACCENTS = ["mint", "sea", "clay", "plum", "rose", "sky"] as const;

const PROFILE_FIELDS =
  "id, display_name, streak_count, longest_streak, last_active_date, goal_of_day_id, goal_of_day_date, bonus_stamps";

const emptyProfile = (id: string) => ({
  id,
  display_name: null as string | null,
  streak_count: 0,
  longest_streak: 0,
  last_active_date: null as string | null,
  goal_of_day_id: null as string | null,
  goal_of_day_date: null as string | null,
  bonus_stamps: 0,
});

export const getProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("profiles")
      .select(PROFILE_FIELDS)
      .eq("id", context.userId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ?? emptyProfile(context.userId);
  });

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

/** Records a sign-in for the given local day and rolls the streak forward. */
export const touchStreak = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ today: dateSchema }).parse(data))
  .handler(async ({ data, context }) => {
    const { data: profile, error } = await context.supabase
      .from("profiles")
      .select(PROFILE_FIELDS)
      .eq("id", context.userId)
      .maybeSingle();
    if (error) throw new Error(error.message);

    const current = profile ?? emptyProfile(context.userId);
    if (current.last_active_date === data.today) return current;

    const yesterday = new Date(`${data.today}T00:00:00Z`);
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    const yesterdayKey = yesterday.toISOString().slice(0, 10);

    const streak =
      current.last_active_date === yesterdayKey
        ? (current.streak_count ?? 0) + 1
        : 1;

    // Every 7 days signed in a row earns 5 stamps.
    const awarded = streak % 7 === 0 ? 5 : 0;
    const bonusStamps = (current.bonus_stamps ?? 0) + awarded;

    const next = {
      ...current,
      streak_count: streak,
      longest_streak: Math.max(current.longest_streak ?? 0, streak),
      last_active_date: data.today,
      bonus_stamps: bonusStamps,
    };

    const { error: upsertError } = await context.supabase
      .from("profiles")
      .upsert({
        id: context.userId,
        streak_count: next.streak_count,
        longest_streak: next.longest_streak,
        last_active_date: next.last_active_date,
        bonus_stamps: next.bonus_stamps,
      });
    if (upsertError) throw new Error(upsertError.message);
    return next;
  });

/** Adds stamps to the current user's bonus balance (manual top-up). */
export const grantBonusStamps = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({ amount: z.number().int().min(1).max(500) }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { data: profile, error } = await context.supabase
      .from("profiles")
      .select(PROFILE_FIELDS)
      .eq("id", context.userId)
      .maybeSingle();
    if (error) throw new Error(error.message);

    const current = profile ?? emptyProfile(context.userId);
    const bonus_stamps = (current.bonus_stamps ?? 0) + data.amount;

    const { error: upsertError } = await context.supabase
      .from("profiles")
      .upsert({ id: context.userId, bonus_stamps });
    if (upsertError) throw new Error(upsertError.message);
    return { bonus_stamps };
  });

/** Picks the goal to focus on for the given local day. */
export const setGoalOfDay = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({ goalId: z.string().uuid().nullable(), today: dateSchema })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("profiles").upsert({
      id: context.userId,
      goal_of_day_id: data.goalId,
      goal_of_day_date: data.goalId ? data.today : null,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });


export const updateDisplayName = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({ displayName: z.string().trim().min(1).max(60) }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("profiles")
      .upsert({ id: context.userId, display_name: data.displayName });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** One-time adoption of goals created before sign-in existed. */
export const claimUnownedGoals = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.rpc("claim_unowned_goals");
    if (error) throw new Error(error.message);
    return { claimed: data ?? 0 };
  });

export const listGoals = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const supabase = context.supabase;
    const [goalsResult, stepsResult] = await Promise.all([
      supabase
        .from("goals")
        .select("*")
        .order("position", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase
        .from("steps")
        .select("*")
        .order("position", { ascending: true })
        .order("created_at", { ascending: true }),
    ]);

    if (goalsResult.error) throw new Error(goalsResult.error.message);
    if (stepsResult.error) throw new Error(stepsResult.error.message);

    const steps = stepsResult.data ?? [];
    const all = goalsResult.data ?? [];
    // Only yearly pillars are listed; each carries its own steps plus the steps
    // of its goals for the year, so progress and "next step" span the whole pillar.
    // Each pillar also carries its goals for the year, with their own tick counts,
    // so the preview cards can list them.
    return all
      .filter((goal) => !goal.parent_id)
      .map((goal) => {
        const children = all.filter((c) => c.parent_id === goal.id);
        const childIds = new Set(children.map((c) => c.id));
        // Each step carries the goal it sits on and the pillar above it, so the
        // step dialog can name both.
        const ownerOf = makeStepOwner(all, goal.title);
        return {
          ...goal,
          steps: steps
            .filter((step) => step.goal_id === goal.id || childIds.has(step.goal_id))
            .map((step) => ({ ...step, ...ownerOf(step.goal_id) })),
          yearGoals: children.map((child) => {
            const own = steps.filter((step) => step.goal_id === child.id);
            return {
              id: child.id,
              title: child.title,
              done: own.filter((step) => step.done).length,
              total: own.length,
              steps: own.map(({ id, title, done }) => ({ id, title, done })),
            };
          }),
        };
      });
  });

export const createGoal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        title: z.string().trim().min(1).max(140),
        accent: z.enum(ACCENTS).optional(),
        icon: z.string().trim().max(40).optional(),
        parentId: z.string().uuid().optional(),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const supabase = context.supabase;

    const { data: existing, error: existingError } = await supabase
      .from("goals")
      .select("position, accent");
    if (existingError) throw new Error(existingError.message);

    const accent =
      data.accent ?? ACCENTS[(existing?.length ?? 0) % ACCENTS.length] ?? "mint";
    const position =
      (existing ?? []).reduce((max, g) => Math.max(max, g.position), 0) + 1;

    const { data: goal, error } = await supabase
      .from("goals")
      .insert({
        title: data.title,
        accent,
        icon: data.icon || null,
        position,
        user_id: context.userId,
        parent_id: data.parentId ?? null,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return { ...goal, steps: [] };
  });

export const updateGoal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({ id: z.string().uuid(), title: z.string().trim().min(1).max(140) })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("goals")
      .update({ title: data.title })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const setGoalArchived = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({ id: z.string().uuid(), archived: z.boolean() }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("goals")
      .update({ archived_at: data.archived ? new Date().toISOString() : null })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteGoal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("goals")
      .delete()
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const reorderGoals = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({ orderedIds: z.array(z.string().uuid()).min(1) }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const supabase = context.supabase;
    // RLS scopes updates to the user's own goals.
    await Promise.all(
      data.orderedIds.map((id, index) =>
        supabase.from("goals").update({ position: index }).eq("id", id),
      ),
    );
    return { ok: true };
  });

export const addStep = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        goalId: z.string().uuid(),
        title: z.string().trim().min(1).max(240),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const supabase = context.supabase;

    const { data: last, error: lastError } = await supabase
      .from("steps")
      .select("position")
      .eq("goal_id", data.goalId)
      .order("position", { ascending: false })
      .limit(1);
    if (lastError) throw new Error(lastError.message);

    const { data: step, error } = await supabase
      .from("steps")
      .insert({
        goal_id: data.goalId,
        title: data.title,
        position: (last?.[0]?.position ?? 0) + 1,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return step;
  });

export const reorderSteps = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({ orderedIds: z.array(z.string().uuid()).min(1) }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const supabase = context.supabase;
    // RLS scopes updates to the user's own steps.
    await Promise.all(
      data.orderedIds.map((id, index) =>
        supabase.from("steps").update({ position: index }).eq("id", id),
      ),
    );
    return { ok: true };
  });

export const updateStep = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({ id: z.string().uuid(), title: z.string().trim().min(1).max(240) })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("steps")
      .update({ title: data.title })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const toggleStep = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        id: z.string().uuid(),
        done: z.boolean(),
        // Local day the tick happened, so per-day task tallies are correct.
        today: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const completed_on = data.done
      ? (data.today ?? new Date().toISOString().slice(0, 10))
      : null;
    const { error } = await context.supabase
      .from("steps")
      .update({ done: data.done, completed_on })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteStep = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("steps")
      .delete()
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const getGoal = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const supabase = context.supabase;
    const [goalResult, stepsResult, notesResult] = await Promise.all([
      supabase.from("goals").select("*").eq("id", data.id).maybeSingle(),
      supabase
        .from("steps")
        .select("*")
        .eq("goal_id", data.id)
        .order("position", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase
        .from("goal_notes")
        .select("id, body, created_at")
        .eq("goal_id", data.id)
        .order("created_at", { ascending: false }),
    ]);
    if (goalResult.error) throw new Error(goalResult.error.message);
    if (stepsResult.error) throw new Error(stepsResult.error.message);
    if (!goalResult.data) throw new Error("Goal not found");
    // Tolerate the notes table not existing yet (migration applied by Lovable
    // on sync): the goal page must still load, just without notes.
    const notes = notesResult.error ? [] : (notesResult.data ?? []);
    const goal = goalResult.data;
    const [childrenResult, parentResult] = await Promise.all([
      supabase
        .from("goals")
        .select("id, title, accent, icon, archived_at, position, steps(id, title, done)")
        .eq("parent_id", data.id)
        .order("position", { ascending: true })
        .order("created_at", { ascending: true }),
      goal.parent_id
        ? supabase.from("goals").select("id, title").eq("id", goal.parent_id).maybeSingle()
        : Promise.resolve({ data: null, error: null }),
    ]);
    if (childrenResult.error) throw new Error(childrenResult.error.message);
    return {
      ...goal,
      steps: stepsResult.data ?? [],
      notes,
      children: childrenResult.data ?? [],
      parent: parentResult.data ?? null,
    };
  });

/** Adds a dated note to a goal. created_at is the record of its date. */
export const addGoalNote = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        goalId: z.string().uuid(),
        body: z.string().trim().min(1).max(4000),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    // Ownership is enforced by RLS through the parent goal (no user_id column).
    const { data: note, error } = await context.supabase
      .from("goal_notes")
      .insert({ goal_id: data.goalId, body: data.body })
      .select("id, body, created_at")
      .single();
    if (error) throw new Error(error.message);
    return note;
  });

export const deleteGoalNote = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("goal_notes")
      .delete()
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const updateGoalDetails = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        id: z.string().uuid(),
        title: z.string().trim().min(1).max(140).optional(),
        why: z.string().max(2000).optional(),
        vision: z.string().max(2000).optional(),
        accent: z.enum(ACCENTS).optional(),
        icon: z.string().trim().max(40).optional(),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const fields: {
      title?: string;
      why?: string;
      vision?: string;
      accent?: string;
      icon?: string | null;
    } = {};
    if (data.title !== undefined) fields.title = data.title;
    if (data.why !== undefined) fields.why = data.why;
    if (data.vision !== undefined) fields.vision = data.vision;
    if (data.accent !== undefined) fields.accent = data.accent;
    if (data.icon !== undefined) fields.icon = data.icon || null;
    const { error } = await context.supabase
      .from("goals")
      .update(fields)
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
