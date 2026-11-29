import { createFileRoute } from "@tanstack/react-router";
import { HeartHandshake } from "lucide-react";
import { AppShell } from "@/components/app-shell";

export const Route = createFileRoute("/_authenticated/tools")({
  head: () => ({
    meta: [
      { title: "Mental health tools - Moongrove" },
      {
        name: "description",
        content: "Small tools for the hard days: grounding, breathing, and a place to check in.",
      },
      { property: "og:title", content: "Mental health tools - Moongrove" },
      {
        property: "og:description",
        content: "Small tools for the hard days: grounding, breathing, and a place to check in.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ToolsPage,
});

/**
 * Placeholder page. The tools themselves are built out later; this route and
 * its menu entries exist so they have somewhere to live.
 */
function ToolsPage() {
  return (
    <AppShell title="Mental health tools" subtitle="For the hard days">
      <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
        <span className="tile-pink mx-auto grid size-12 place-items-center rounded-xl text-[#4f1506]">
          <HeartHandshake className="size-6" strokeWidth={2} />
        </span>
        <p className="mt-4 font-heading text-base text-black">Nothing here yet</p>
        <p className="mx-auto mt-2 max-w-sm font-serif text-sm text-black/50">
          This is where the tools will live — grounding, breathing, and anything else that helps on
          a hard day.
        </p>
      </div>
    </AppShell>
  );
}
