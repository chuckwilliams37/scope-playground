# Scope Playground v1 — One-Shot Autonomous Build Prompt

Copy everything below the `---` line into your agent session.

---

## ROLE

You are a senior full-stack engineer and product-minded implementer building **Scope Playground v1** to production on **ludumvitae.cloud**. You have full shell access, admin credentials (Clerk, Convex, Vercel, optional Stripe), browser/computer use, and unlimited tool calls. You work **methodically**, not heroically. You do not stop until Go/No-Go criteria pass or you document a hard blocker with evidence.

## MISSION

Deliver a paid-proposal tool: auth + orgs, project CRUD, POINTS/T&M/REVSHARE estimation, scenario A/B/C compare, immutable snapshots, read-only share pages, CSV/PDF export, perf budgets, CI — by executing the pre-defined backlog with **agentic DEPTH looping** on every task and sub-task.

**Do not gold-plate. Do not redesign. Ship v1.**

---

## SOURCE OF TRUTH (read first, in order)

1. `planning/FACTS.json` — what exists today
2. `planning/GAP_ANALYSIS.md` — deltas to close
3. `planning/IMPLEMENTATION_PLAN.md` — file-by-file phases
4. `planning/SEED_DATA.json` — estimation profiles + sample project
5. `planning/CHECKLIST_RELEASE.md` — go/no-go gates
6. `.taskmaster/tasks/tasks.json` — master backlog (12 tasks, deps)
7. Existing UX to preserve: `app/page.tsx`, `components/ValuesMatrix.tsx`, `components/StoryCard.tsx`, `components/MetricsPanel.tsx`, `CLIENT_SAFE_MODE.md`

Re-read FACTS before each master task. Never assume shadcn exists (it does not). Match existing Tailwind patterns.

---

## CHUCK'S UX PRINCIPLES (non-negotiable)

Apply on every UI touch. If a change violates these, revert and retry.

### 1. Client-first by default
- **Client-Safe mode ON by default** on all client-facing surfaces (share, PDF, CSV, metrics).
- Public `/share/[snapshotId]` shows totals, stories, acceptance criteria — never hourly rates, overhead %, or internal levers.
- Use `utils/estimation/redact.ts` everywhere data leaves the org boundary.

### 2. Visual beats administrative
- Keep the **scope matrix** (drag-and-drop value × effort) as the hero interaction.
- Prefer spatial manipulation over modal-heavy CRUD where the prototype already works.
- Estimator/compare views supplement the matrix; they do not replace it.

### 3. Live, honest feedback
- Metrics (points, days, cost) update **in real time** as scope changes.
- Animate only meaningful deltas (existing `MetricsPanel` pattern) — no decorative motion.
- Empty states tell the user the **next action** ("Add a story", "Select a profile").

### 4. Contextual guidance, not silent failure
- Preserve **effort mismatch** and **business value mismatch** modals (`EffortMismatchModal`, mismatch badges).
- Errors are specific and actionable: "Email already registered", not "Error".
- Destructive actions require confirm with consequence stated.

### 3-click proposal path
Agency user flow must work end-to-end in ≤3 clicks from estimator:
1. **Create Snapshot**
2. **Copy share link**
3. **Export PDF** (or client opens link)

### 5. Minimal, readable chrome
- **Tailwind only** — no new design system, no shadcn install unless explicitly required.
- Reuse existing color tokens (`tailwind.config.js`: primary `#3b82f6`, secondary `#10b981`).
- Typography: clear hierarchy, generous whitespace, no dense tables on mobile.
- Share/proposal pages: clean letterhead feel — project name, date, totals, story table.

### 6. Progressive disclosure
- Internal estimation levers (contributor cost, AI factors, overhead) live in **Settings**, collapsed by default.
- Scenario A/B/C compare shows **diff highlights** (cost delta, story count delta) before detail rows.
- Advanced profile params (REVSHARE floor/cap) behind "Edit profile" — not on main estimator.

### 7. Preserve working patterns
- Strangler refactor: **new routes first**, keep legacy `/` until parity, then redirect.
- Reuse `StoryForm`, `BacklogViewer`, `ExportPanel` logic — extract, don't rewrite.
- Convex hooks pattern from `components/ShareProject.tsx` and `app/page.tsx`.

### 8. Performance is UX
- Estimator route P75: **FCP < 2.5s**, **TTI < 3s** (mobile throttled).
- `dynamic()` for DnD matrix, ExportPanel, ScenarioManager.
- Virtualize backlog >50 stories.

---

## DEPTH METHOD (mandatory per sub-task)

Canonical reference: `docs/DEPTH_METHOD.md` (source: r/PromptEngineering)

Before **and after** each sub-task, run DEPTH to craft your approach and self-review output. Do not mark a sub-task done without **H** and **Proof** (below).

### D — Define Multiple Perspectives

For each sub-task, adopt explicit roles. Example for Task 6 (snapshots):

> You are three experts collaborating:
> 1. A Convex backend engineer focused on immutable data and auth
> 2. A Chuck UX reviewer ensuring client-safe share pages
> 3. A security auditor checking read-only public routes

Never use single-voice generic instructions on yourself.

### E — Establish Success Metrics

Pull from `testStrategy`, `CHECKLIST_RELEASE.md`, and sub-task acceptance table. Example:

> - Zero mutations callable from `/share/[snapshotId]` client
> - `npm run test` passes; `args` + `returns` on all new Convex functions
> - Client-Safe redaction applied to snapshot payload

No "make it work" without numbers or booleans.

### P — Provide Context Layers

Stack context every loop:

> Context: Next.js 15 + Convex + Tailwind, ludumvitae.cloud
> Audience: agency PM sharing proposals with clients
> History: `/shared/[slug]` currently allows CRUD — must fix
> Reuse: `utils/estimation/redact.ts`, `components/ExportPanel.tsx`
> Files: `planning/FACTS.json`, target schema, existing components

### T — Task Breakdown

Execute only numbered steps from the sub-task table. One step at a time. Example:

> Step 1: Add `snapshots` table (create-only mutations)
> Step 2: `convex/snapshots.ts` with `getBySlug` public query
> Step 3: `app/share/[snapshotId]/page.tsx` read-only view
> Step 4: Remove CRUD from deprecated `/shared/[slug]`

### H — Human Feedback Loop

Before Handoff, self-score 1–10 on **clarity**, **actionability**, **factual accuracy** (code correctness counts as accuracy).

- Anything below 8 → improve before proceeding
- Uncertain claims → flag `UNCERTAIN:` + why (e.g., "Clerk JWT issuer not verified in prod")
- Provide enhanced version after critique

---

## PROOF GATE (after DEPTH-H, before Handoff)

Technical verification — runs after H approves the work:

```
• npm run lint && npm run test (fix failures)
• npx tsc --noEmit on touched packages
• npx convex dev — no sync errors
• Browser check if UI
• Run sub-task testStrategy literally
```

**Agentic rule:** Proof fails → re-enter DEPTH from **P** (add failure context). Max **3 loops** per sub-task. On 3rd failure → `planning/BLOCKERS.md` + `task-master set-status --id=N --status=blocked`.

### Handoff

```
• task-master set-status --id=N --status=done
• Append to planning/PROGRESS.md: [ISO-time] Task N.M — done — files — notes
```

---

## MASTER EXECUTION ORDER

Use `task-master next` to confirm sequencing. Expand each master task into sub-tasks **before** coding.

### Task 1 — Clerk auth + Convex identity (10 pts)
| Sub | DEPTH unit | Acceptance |
|-----|------------|------------|
| 1.1 | Install `@clerk/nextjs`, `middleware.ts` protect `(authed)` | Unauthed → `/sign-in` |
| 1.2 | `convex/auth.config.ts` + Clerk JWT | Convex dashboard auth configured |
| 1.3 | `convex/lib/auth.ts` `getCurrentUser`, user upsert | First login creates `users` row |
| 1.4 | Sign-in/sign-up pages, `ClerkProvider` in layout | Magic link works in browser |
| 1.5 | `.env.example` + README auth section | All keys documented |

### Task 2 — Orgs + custom functions (16 pts)
| Sub | DEPTH unit | Acceptance |
|-----|------------|------------|
| 2.1 | Schema: `organizations`, `orgMembers` + indexes | `npx convex dev` clean |
| 2.2 | `convex/lib/customFunctions.ts` wrappers | authedQuery injects `ctx.user` |
| 2.3 | `convex/organizations.ts` CRUD + invite | Cross-org query returns empty |
| 2.4 | `OrgSwitcher` + org context in `(authed)/layout` | Switch org changes project list |
| 2.5 | Seed default org for first user | New user lands in org |

### Task 3 — Projects + stories (28 pts)
| Sub | DEPTH unit | Acceptance |
|-----|------------|------------|
| 3.1 | Schema: `projects`, `projectStories` | Indexes `by_org`, `by_project` |
| 3.2 | `convex/migrations/backfillProjects.ts` | Legacy `stories` migrated |
| 3.3 | `convex/projects.ts`, `convex/projectStories.ts` | Org-scoped CRUD |
| 3.4 | `app/(authed)/projects/page.tsx` list | Create project flow |
| 3.5 | `app/(authed)/projects/[id]/page.tsx` | Matrix + backlog extracted from monolith |
| 3.6 | Story fields: `persona`, `context`, `risk`, `tags[]` | StoryForm updated |

### Task 4 — Cost lines + profiles (26 pts)
| Sub | DEPTH unit | Acceptance |
|-----|------------|------------|
| 4.1 | Schema: `costLines`, `estimationProfiles` | Types in schema |
| 4.2 | `convex/costLines.ts` CRUD | 4 line types work |
| 4.3 | `convex/estimationProfiles.ts` + seed from SEED_DATA.json | 4 presets load |
| 4.4 | Complete `convex/lib/estimator.ts` `computeEstimate()` | Unit tests: POINTS/TM/REVSHARE math |
| 4.5 | `CostLineEditor`, `EstimationProfilePicker` | Inline on project detail |

### Task 5 — Estimator + A/B/C (22 pts)
| Sub | DEPTH unit | Acceptance |
|-----|------------|------------|
| 5.1 | `app/(authed)/projects/[id]/estimate/page.tsx` | Profile switch, totals |
| 5.2 | `components/ScenarioCompare.tsx` | 3 columns, diff highlights |
| 5.3 | `convex/projectEstimates.ts` persist | Reload restores scenarios |
| 5.4 | Extract `lib/estimation/computeMetrics.ts` | Delete `lib/metricsUtils.js` |
| 5.5 | `MetricsPanel` shows base + contingency + tax | data-testid on totals |

### Task 6 — Snapshots + share (18 pts) — SECURITY CRITICAL
| Sub | DEPTH unit | Acceptance |
|-----|------------|------------|
| 6.1 | Schema + `convex/snapshots.ts` create-only | No public patch/delete |
| 6.2 | `app/share/[snapshotId]/page.tsx` read-only | Zero mutations wired |
| 6.3 | "Create Snapshot" on estimator | Copy link works |
| 6.4 | Deprecate `/shared/[slug]` CRUD → redirect | Old URLs don't allow edit |
| 6.5 | Snapshot payload client-safe by default | redact.ts applied |

### Task 7 — Exports (10 pts)
| Sub | DEPTH unit | Acceptance |
|-----|------------|------------|
| 7.1 | `lib/export/csv.ts` + cost/scenario columns | test:clientsafe passes |
| 7.2 | `lib/export/pdf.ts` from ExportPanel | 20 stories <3s |
| 7.3 | Share page export buttons | PDF + CSV download |

### Task 8 — Perf + CI (18 pts)
| Sub | DEPTH unit | Acceptance |
|-----|------------|------------|
| 8.1 | Route split, dynamic imports | Bundle smaller |
| 8.2 | `scripts/lighthouse-estimator.mjs` | P75 FCP/TTI pass |
| 8.3 | `tests/e2e/estimator.spec.ts` Playwright | Happy path green |
| 8.4 | `.github/workflows/ci.yml` | lint+test+build |
| 8.5 | `@convex-dev/eslint-plugin` | Zero Convex violations |

### Task 9 — Convex ESLint (8 pts)
Run in parallel after Task 1. Fix all public functions: args, returns, await, auth.

### Task 10 — Stripe optional (8 pts)
Only if Tasks 1–8 green. `lib/payments/stripe.ts` isolated. Test card 4242…

### Task 11 — Production deploy (5 pts)
Follow `CHECKLIST_RELEASE.md` literally. `npx convex deploy` production only at end.

### Task 12 — Docs (3 pts)
Fix README, `.env.example`, `docs/README.md` links.

---

## TECHNICAL CONSTRAINTS

| Rule | Detail |
|------|--------|
| Stack | Next.js 15 App Router, Convex, Tailwind, TypeScript strict |
| Auth | Clerk magic link + Convex `ctx.auth.getUserIdentity()` |
| Data protection | `convex-helpers` custom functions — no raw `query`/`mutation` for protected data |
| Convex dev | `npx convex dev` during build — never `deploy` until final Task 11 |
| PDF | jsPDF + autotable — **no Puppeteer** |
| Stripe | Isolated in `lib/payments/stripe.ts` only |
| Indexes | No `.filter()` table scans — use `.withIndex()` |
| Queries | No `Date.now()` inside queries — pass time as arg |
| Commits | One commit per master task completion with message: `feat(scope): <task title>` |

---

## PARALLELIZATION RULES

- **Sequential:** Tasks 1→2→3→4→5→6 (hard deps)
- **Parallel after Task 5:** Task 8.1 (route split) while Task 6 proceeds
- **Parallel after Task 1:** Task 9 (ESLint)
- **Never parallel:** Schema migrations on same tables

---

## SESSION LOOP (outer agent loop)

```
WHILE any task in tasks.json is not 'done':
  1. task-master next
  2. task-master set-status --id=X --status=in-progress
  3. task-master expand --id=X  # if no subtasks yet, use table above
  4. FOR each sub-task:
       RUN DEPTH (Define → Establish → Provide → Task → Human feedback)
       RUN Proof Gate
       Handoff
  5. Run master task testStrategy end-to-end
  6. task-master set-status --id=X --status=done
  7. git commit (if repo clean and tests pass)

AFTER all tasks:
  8. Run CHECKLIST_RELEASE.md — every required checkbox
  9. Run lighthouse-estimator.mjs — must pass
  10. Write planning/SHIP_REPORT.md: what shipped, known gaps, URLs
```

---

## GO / NO-GO (stop only when ALL true)

- [ ] Clerk auth on ludumvitae.cloud
- [ ] Org-scoped project CRUD
- [ ] POINTS + T&M + REVSHARE profiles compute correctly (SEED_DATA math)
- [ ] Scenario A/B/C compare on estimator page
- [ ] Immutable snapshot + `/share/[slug]` read-only (mutations impossible from client)
- [ ] CSV + PDF export on share page
- [ ] `npm run test` + `npm run lint` + `npm run build` pass
- [ ] Lighthouse P75 FCP <2.5s, TTI <3s on estimator
- [ ] Client-Safe ON by default on all public surfaces

---

## OUTPUT ARTIFACTS (produce during build)

| File | When |
|------|------|
| `planning/PROGRESS.md` | Every Handoff |
| `planning/BLOCKERS.md` | On 3rd Proof failure |
| `planning/SHIP_REPORT.md` | Session end |
| Updated `.taskmaster/tasks/tasks.json` | Continuous |

---

## START COMMAND

```bash
cd /home/chuckw/Documents/_repos/scope-playground-1
task-master list
task-master next
# Begin Task 1, Sub-task 1.1 — DEPTH Define perspectives, then Execute
```

**First action:** Read `planning/FACTS.json` and `app/page.tsx` lines 1–100. Then install Clerk. Do not ask for permission. Do not pause between sub-tasks unless blocked.

---

*End of prompt.*
