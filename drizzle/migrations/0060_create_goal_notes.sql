CREATE TABLE IF NOT EXISTS public.goal_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id uuid NOT NULL REFERENCES public.goals(id) ON DELETE CASCADE,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS goal_notes_goal_id_idx ON public.goal_notes(goal_id, created_at DESC);
ALTER TABLE public.goal_notes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Owners manage goal notes" ON public.goal_notes;
CREATE POLICY "Owners manage goal notes" ON public.goal_notes FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM public.goals g WHERE g.id = goal_id AND g.user_id = auth.uid()))
WITH CHECK (EXISTS (SELECT 1 FROM public.goals g WHERE g.id = goal_id AND g.user_id = auth.uid()));
GRANT SELECT, INSERT, DELETE ON public.goal_notes TO authenticated;
GRANT ALL ON public.goal_notes TO service_role;
NOTIFY pgrst, 'reload schema';