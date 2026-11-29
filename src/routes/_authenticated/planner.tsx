import { createFileRoute, redirect } from "@tanstack/react-router";

// The planner was removed; keep the old URL working for bookmarks.
export const Route = createFileRoute("/_authenticated/planner")({
  beforeLoad: () => {
    throw redirect({ to: "/overview" });
  },
});
