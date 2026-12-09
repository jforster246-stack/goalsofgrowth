ALTER TABLE public.goals ADD COLUMN parent_id uuid REFERENCES public.goals(id) ON DELETE CASCADE;
CREATE INDEX goals_parent_id_idx ON public.goals(parent_id);