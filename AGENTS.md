<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Goal-stamp awards use a unique user/goal database key and conflict-ignoring writes; views and balance deduplicate by goal ID as a safeguard against repeat requests.

- Menus: the pages live under /awa/menus, opened from the A While Away page (no nav entry). Every menu activity is linked to an A While Away hobby via hobby_id (unique per user) and is reused across menus via menu_items; standalone or goal-step-linked activities are not supported. Why: menus are only ever built from the user's hobbies.

- Appearance: colour themes (`data-theme`, src/lib/theme.ts) and fonts (`data-font`, src/lib/font.ts) are independent; theme blocks in styles.css must never set `--font-*`. Why: users mix and match any colours with any font.

- Modern text sizing is scoped to `data-font="modern"` through text tokens and fixed-size text overrides, never the root rem size. Why: typography can shrink without shrinking spacing or touch controls.
- A font style's fixed-size text override must never sit on an element that also carries a token text size; use the `modern:` / `traditional:` variants so exactly one size utility applies. Why: an unlayered fixed-size override beats the token utility and changes which size the element gets instead of scaling it.

- Full-strength accent backgrounds and pink gradient actions use theme-specific `--on-*` icon ink in styles.css. Why: dark icon ink cannot be reused on dark palettes; check gradient endpoints and every theme at 3:1 or better.

- Routine editor text fields auto-size to their content and container width, with fixed grid tracks for actions; this keeps long steps readable and touch controls stable across screen sizes.

- Keep the retired Observatory URL as a redirect to the wins page so old bookmarks remain usable; retain historical collectible data without loading it in the active UI.

- AppShell owns shared page gutters and uses the available content width. 

- Weekly reset drafts save every answer, unfinished input and current step in an owner-only account row, with an account-scoped local retry cache and serialized writes; save-and-close waits for account saving, and finishing/resetting drains writes before clearing the draft so progress survives device changes without stale writes restoring it.


- Planner: feature removed; /planner redirects to /overview and planner_weeks/planner_items/planner_reset_drafts tables are kept untouched. Why: user retired it but old bookmarks and data should survive.

- Full habit tracker grouping and filtering share the browser-safe habit-groups helper across date views; categories use the saved habit area, so changing views never changes habit data.
- Tracker filter pills combine time and category options in one group; each selection supplies its grouping and key to both date views, avoiding a separate mode switch.
- Daily habit lists use habitListSections for active/Done partitions; habitDisplayOrder applies only to fixed tracker rows, so completion has the right behaviour in each view.

- Bucket list items open shared detail options from list rows, random picks, Home and search; only explicit completion controls tick them off. The shared editor keeps Save/Cancel and failed drafts intact so behaviour stays consistent everywhere.

- Bucket list sections use a browser-safe partition of saved completion state; completion takes priority over pins, and newly completed items reveal in the bottom Done section from row or dialog actions without rewriting saved order.

- Moongrove groups completed goals and logged wins together using saved achievement months, newest first, with undated goals kept separately; the browser-safe grouping preserves historical records without inventing completion dates.

- Page navigation: the signed-in guard uses the local session (getSession), not a network getUser call, and queries default to a 30s staleTime with intent preloading. Why: page changes felt slow; server functions still verify tokens.

- Yearly pillars hold goals for the year via goals.parent_id; listGoals returns only top-level pillars (with their children's steps merged for progress), and a goal page shows either its year goals (pillar) or its steps (child). Why: pillars break into yearly goals, which break into steps.

- Pillar rows and cards never list their goals for the year; those goals appear only on the pillar page as YearGoalContainers, with listGoals supplying each child's ordered steps and nextGoalSteps selecting three unfinished steps. Why: the cards stay short, and the expandable previews must agree with the full goal's remaining work.
- Type hierarchy: h1–h6 and paragraph defaults live in the base layer of styles.css, sized from --text-* tokens, with text-p / text-p-md / text-p-lg utilities for base, medium and large paragraphs. Why: one consistent scale that every font style (including Modern scaling) follows.
- Step ownership: the browser-safe step-owners helper names the goal a step sits on and the pillar above it, and listGoals annotates every step with it. Why: steps are pooled under a pillar, so anything showing a step can say where it came from.
- Pillar visual identities use the shared browser-safe PillarIcon mapping across list, grid, compact cards and goal headings; leave progress moons and saved motif data intact. Why: the same pillar should be recognizable in every layout.
- Shared background surfaces use flat default tokens in styles.css, with gradient overrides scoped to Moonlight and Wild berries only; this keeps every other theme flat.
- Random-step picks use the browser-safe random-goal-step helper: select an eligible goal evenly, then an unfinished step evenly; reuse StepActionsModal so ownership and actions match other entry points.
