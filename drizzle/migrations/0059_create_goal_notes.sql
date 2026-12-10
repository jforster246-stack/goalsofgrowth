-- Dated notes attached to a goal. Used under each goal of the yearly pillars
-- (and on any goal page): a running, timestamped log the user can add to.
CREATE TABLE IF NOT EXISTS public.goal_notes (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references public.goals(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

CREATE INDEX IF NOT EXISTS goal_notes_goal_id_idx ON public.goal_notes(goal_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.goal_notes TO authenticated;
GRANT ALL ON public.goal_notes TO service_role;

ALTER TABLE public.goal_notes ENABLE ROW LEVEL SECURITY;

-- Ownership follows the parent goal, exactly like steps (no user_id column).
DROP POLICY IF EXISTS "Users manage own goal notes" ON public.goal_notes;
CREATE POLICY "Users manage own goal notes" ON public.goal_notes
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.goals g WHERE g.id = goal_notes.goal_id AND g.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.goals g WHERE g.id = goal_notes.goal_id AND g.user_id = auth.uid()));

NOTIFY pgrst, 'reload schema';
