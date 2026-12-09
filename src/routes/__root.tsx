import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useRef, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { supabase } from "@/integrations/supabase/client";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        content:
          "width=device-width, initial-scale=1, viewport-fit=cover, maximum-scale=1",
      },
      { name: "theme-color", content: "#f7f7f5" },
      { title: "Moongrove — a quiet place to finish small things" },
      {
        name: "description",
        content:
          "Moongrove is a gentle goal tracker: set yearly pillars, break them into small steps, and check them off one calm step at a time.",
      },
      { property: "og:title", content: "Moongrove — a quiet place to finish small things" },
      {
        property: "og:description",
        content:
          "Set yearly pillars, break them into small steps, and check them off one calm step at a time.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Faculty+Glyphic&family=Fanwood+Text:ital@0;1&family=JetBrains+Mono:wght@400;500&family=Inter:wght@400;500;600;700&family=Unbounded:wght@400;500;600;700&family=VT323&family=Special+Elite&family=DM+Sans:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
        {/* Apply the saved colour theme + font style before first paint. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var L=localStorage,t=L.getItem('gog-theme'),f=L.getItem('gog-font');if(!L.getItem('gog-appearance-v2')){if(t==='y2k'){t='moonlight';f='pixel';}else if(t==='cobalt'){f='pixel';}else if(t==='notes'){f='system';}if(t)L.setItem('gog-theme',t);if(f)L.setItem('gog-font',f);L.setItem('gog-appearance-v2','1');}if(t==='y2k')t='moonlight';document.documentElement.setAttribute('data-theme',t||'moonlight');document.documentElement.setAttribute('data-font',f||'modern');}catch(e){}",
          }}
        />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  const signedInUserId = useRef<string | null>(null);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "INITIAL_SESSION") {
        signedInUserId.current = session?.user.id ?? null;
        return;
      }

      if (event === "SIGNED_IN") {
        const nextUserId = session?.user.id ?? null;
        if (nextUserId === signedInUserId.current) return;
        signedInUserId.current = nextUserId;
      } else if (event === "SIGNED_OUT") {
        signedInUserId.current = null;
      } else if (event !== "USER_UPDATED") {
        return;
      }

      // Defer router work until the auth callback has released its internal lock.
      // This also avoids invalidating a route while React is hydrating it.
      window.setTimeout(() => {
        router.invalidate().catch((error: unknown) => {
          reportLovableError(error, { boundary: "auth_router_invalidation" });
        });
        if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
      }, 0);
    });
    return () => sub.subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
