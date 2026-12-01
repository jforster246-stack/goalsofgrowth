import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const listBucketList = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("bucket_list_items")
      .select("id, title, done, done_at, created_at, pinned_at")
      .order("created_at", { ascending: true });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const addBucketListItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ title: z.string().trim().min(1).max(300) }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("bucket_list_items")
      .insert({ title: data.title, user_id: context.userId });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const updateBucketListItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({ id: z.string().uuid(), title: z.string().trim().min(1).max(300).optional(), done: z.boolean().optional(), pinned: z.boolean().optional() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const patch: { title?: string; done?: boolean; done_at?: string | null; pinned_at?: string | null } = {};
    if (data.pinned !== undefined) patch.pinned_at = data.pinned ? new Date().toISOString() : null;
    if (data.title !== undefined) patch.title = data.title;
    if (data.done !== undefined) {
      patch.done = data.done;
      patch.done_at = data.done ? new Date().toISOString() : null;
    }
    const { error } = await context.supabase.from("bucket_list_items").update(patch).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteBucketListItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("bucket_list_items").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
