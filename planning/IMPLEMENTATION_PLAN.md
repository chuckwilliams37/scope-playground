# Scope Playground v1 — Implementation Plan

**Target:** ludumvitae.cloud · Next.js 15 + Convex + Tailwind · Paid proposal tool  
**Total estimate:** **144 story points** (~7–9 sprints at 16–20 pts/sprint)

---

## Architecture Deltas

### New / Renamed Tables (`convex/schema.ts`)

| Table | Purpose |
|-------|---------|
| `organizations` | `{ name, slug, createdAt }` |
| `orgMembers` | `{ orgId, userId, role: "owner" \| "admin" \| "member", joinedAt }` index `by_org_and_user` |
| `projects` | `{ orgId, name, description, status, tags, createdBy, createdAt, updatedAt }` index `by_org` |
| `projectStories` | Rename/migrate from flat `stories` → `{ projectId, title, persona, context, userStory, acceptanceCriteria[], points, risk, tags[], businessValue, category, effortCategory, notes }` index `by_project` |
| `costLines` | `{ projectId, type: "fixed" \| "hourly" \| "license" \| "contingency", label, amount, unit?, hours?, rate?, notes? }` index `by_project` |
| `estimationProfiles` | `{ orgId, name, model: "POINTS" \| "TM" \| "REVSHARE", isDefault, params: object }` index `by_org` |
| `projectEstimates` | `{ projectId, profileId, scenarioKey: "A" \| "B" \| "C", totals: object, computedAt }` |
| `snapshots` | `{ projectId, orgId, slug, name, createdBy, createdAt, payload: string (JSON), payloadHash, isPublic, expiresAt? }` index `by_slug`, `by_project` |

**Deprecate (v1):** flat `stories` (migrate data), mutable `sharedProjects`/`sharedStories` (replace with snapshots).

### Permission Rules

- `convex/lib/auth.ts` — `getCurrentUser(ctx)` via Clerk JWT → `users` row
- `convex/lib/customFunctions.ts` — `authedQuery`, `authedMutation`, `orgQuery`, `orgMutation`
- All project mutations: verify `orgMembers` role ≥ `member`; delete/settings require `admin`
- Snapshot mutations: create only; **no** `patch`/`delete` on `snapshots` (internal cleanup cron only)
- Public `snapshots.getBySlug` query: no auth; returns redacted payload when `isPublic`

### Estimation Engine (`convex/lib/estimator.ts`)

```typescript
export type EstimateModel = "POINTS" | "TM" | "REVSHARE";

export function computeEstimate(input: {
  model: EstimateModel;
  stories: { points: number }[];
  costLines: CostLine[];
  params: PointsParams | TmParams | RevShareParams;
  contingencyPct: number;
  taxPct: number;
}): EstimateResult;
```

| Model | Params | Formula (base) |
|-------|--------|----------------|
| POINTS | `dollarsPerPoint` | `sum(points) * dollarsPerPoint + costLines` |
| T&M | `hourlyRate`, `hoursPerPoint` | `sum(points) * hoursPerPoint * hourlyRate + costLines` |
| REVSHARE | `revSharePct`, `floorAmount`, `capAmount?` | `clamp(projectedRevenue * pct, floor, cap) + costLines` |

---

## Task Breakdown (file-by-file)

### Phase 1 — Foundation (Auth + Orgs) · 34 pts

| # | File(s) | Task | Pts |
|---|---------|------|-----|
| 1.1 | `package.json`, `middleware.ts`, `app/layout.tsx` | Install `@clerk/nextjs`; wrap app; protect `/` and future `/app/*` routes | 5 |
| 1.2 | `convex/auth.config.ts`, `convex/lib/auth.ts` | Convex Clerk integration; `getCurrentUser`; upsert user on first login | 5 |
| 1.3 | `convex/schema.ts` | Add `organizations`, `orgMembers` tables + indexes | 3 |
| 1.4 | `convex/organizations.ts` | `createOrg`, `listMyOrgs`, `inviteMember`, `updateMemberRole` | 8 |
| 1.5 | `convex/lib/customFunctions.ts` | `authedQuery`, `authedMutation`, `orgQuery`, `orgMutation` wrappers | 5 |
| 1.6 | `app/(authed)/layout.tsx`, `components/OrgSwitcher.tsx` | Org context provider; switcher in nav | 5 |
| 1.7 | `.env.example`, `README.md` | Document Clerk + Convex env vars | 3 |

### Phase 2 — Project & Story CRUD · 28 pts

| # | File(s) | Task | Pts |
|---|---------|------|-----|
| 2.1 | `convex/schema.ts` | Add `projects`, `projectStories`; migration from `stories` | 5 |
| 2.2 | `convex/projects.ts` | `listProjects`, `getProject`, `createProject`, `updateProject`, `archiveProject` | 8 |
| 2.3 | `convex/projectStories.ts` | CRUD with `risk` enum, `tags[]`, `persona`, `context` | 8 |
| 2.4 | `app/(authed)/projects/page.tsx` | Project list view | 3 |
| 2.5 | `app/(authed)/projects/[id]/page.tsx` | Project detail shell (extract from `app/page.tsx`) | 4 |

### Phase 3 — Cost Lines + Estimation Profiles · 26 pts

| # | File(s) | Task | Pts |
|---|---------|------|-----|
| 3.1 | `convex/schema.ts` | Add `costLines`, `estimationProfiles` | 3 |
| 3.2 | `convex/costLines.ts` | CRUD for fixed/hourly/license/contingency lines | 5 |
| 3.3 | `convex/estimationProfiles.ts` | CRUD + org defaults; seed POINTS/TM/REVSHARE presets | 5 |
| 3.4 | `convex/lib/estimator.ts` | `computeEstimate()` for all three models + contingency + tax | 8 |
| 3.5 | `components/CostLineEditor.tsx` | Inline editor on project detail | 3 |
| 3.6 | `components/EstimationProfilePicker.tsx` | Profile selector with param preview | 2 |

### Phase 4 — Estimator UI + Scenario Compare · 22 pts

| # | File(s) | Task | Pts |
|---|---------|------|-----|
| 4.1 | `app/(authed)/projects/[id]/estimate/page.tsx` | Estimator page: totals, breakdown, profile switch | 8 |
| 4.2 | `components/ScenarioCompare.tsx` | Side-by-side A/B/C columns with diff highlights | 5 |
| 4.3 | `convex/projectEstimates.ts` | Persist scenario computations per project | 3 |
| 4.4 | Refactor `app/page.tsx` | Extract `calculateMetrics` → `lib/estimation/computeMetrics.ts`; delete duplicate `lib/metricsUtils.js` | 3 |
| 4.5 | `components/MetricsPanel.tsx` | Consume shared estimator; show base + contingency + tax | 3 |

### Phase 5 — Snapshots + Share · 18 pts

| # | File(s) | Task | Pts |
|---|---------|------|-----|
| 5.1 | `convex/schema.ts`, `convex/snapshots.ts` | Immutable snapshot create + public `getBySlug` query | 5 |
| 5.2 | `app/share/[snapshotId]/page.tsx` | Read-only proposal view (stories, totals, branding) | 5 |
| 5.3 | `app/(authed)/projects/[id]/estimate/page.tsx` | "Create Snapshot" button → slug URL copy | 3 |
| 5.4 | `app/shared/[slug]/page.tsx` | Redirect to snapshot route or deprecate; remove CRUD mutations | 3 |
| 5.5 | `utils/estimation/redact.ts` | Ensure snapshot payload uses client-safe redaction by default | 2 |

### Phase 6 — Exports · 10 pts

| # | File(s) | Task | Pts |
|---|---------|------|-----|
| 6.1 | `lib/export/csv.ts` | Move from `utils/export/csv.ts`; add cost lines + scenario columns | 3 |
| 6.2 | `lib/export/pdf.ts` | Extract from `ExportPanel.tsx`; use **jsPDF + autotable** (already in deps, no Puppeteer — keeps Vercel serverless friendly; Puppeteer needs dedicated Node runtime) | 5 |
| 6.3 | `app/api/export/pdf/route.ts` | Optional server route for large proposals (POST snapshotId → PDF stream) | 2 |

**PDF justification:** Stay with jsPDF (in-repo, tested, optimized per `docs/guides/pdf-optimization-guide.md`). Puppeteer adds ~300MB Chromium + cold-start pain on Vercel. React-PDF requires rewrite of layout. jsPDF is sufficient for v1.

### Phase 7 — Payments (Optional) · 8 pts

| # | File(s) | Task | Pts |
|---|---------|------|-----|
| 7.1 | `lib/payments/stripe.ts` | Checkout session create; deposit amount from snapshot | 3 |
| 7.2 | `app/api/webhooks/stripe/route.ts` | `checkout.session.completed` → mark snapshot `depositPaid` | 3 |
| 7.3 | `components/DepositButton.tsx` | On share page when org enables deposits | 2 |

### Phase 8 — Perf, Tests, Ops · 18 pts

| # | File(s) | Task | Pts |
|---|---------|------|-----|
| 8.1 | Split `app/page.tsx` | Route groups; `dynamic()` for ExportPanel, ScenarioManager, DnD matrix | 5 |
| 8.2 | `scripts/lighthouse-estimator.mjs` | CI script: P75 FCP <2500ms, TTI <3000ms on `/projects/[id]/estimate` | 3 |
| 8.3 | `tests/e2e/estimator.spec.ts` | Playwright happy path: create project → add story → see totals | 5 |
| 8.4 | `.github/workflows/ci.yml` | `lint`, `test`, `build`, optional Lighthouse | 3 |
| 8.5 | `eslint` + `@convex-dev/eslint-plugin` | Add Convex ESLint rules per workspace standards | 2 |

---

## Story Point Summary

| Phase | Points |
|-------|--------|
| 1 Foundation | 34 |
| 2 Projects | 28 |
| 3 Estimation | 26 |
| 4 Estimator UI | 22 |
| 5 Snapshots | 18 |
| 6 Exports | 10 |
| 7 Payments (opt) | 8 |
| 8 Perf/Ops | 18 |
| **Total** | **144** (136 without optional Stripe) |

---

## Performance Plan

| Tactic | Target | File |
|--------|--------|------|
| Extract estimator to `/estimate` route | Reduce `/` FCP | `app/(authed)/projects/[id]/estimate/page.tsx` |
| RSC for project list + snapshot share | Server-fetch via Convex HTTP or preload | `app/share/[snapshotId]/page.tsx` |
| `dynamic(import('./ValuesMatrix'))` | Defer DnD kit ~40KB | estimator route |
| `React.memo` on `StoryCard`, `MetricsPanel` | Reduce re-renders on drag | components |
| Virtualize backlog when >50 stories | `@tanstack/react-virtual` | `BacklogViewer.tsx` |
| Remove inline sample data (200 lines) | Shrink main bundle | `app/page.tsx` |
| Precompute snapshot payload server-side | Share page TTI | `convex/snapshots.ts` |

---

## Testing (minimal happy path)

```typescript
// tests/e2e/estimator.spec.ts
test('estimator shows totals for POINTS profile', async ({ page }) => {
  await page.goto('/projects/test-id/estimate');
  await expect(page.getByTestId('total-cost')).toBeVisible();
  await expect(page.getByTestId('scenario-a')).toContainText('$');
});
```

```javascript
// scripts/lighthouse-estimator.mjs — gate on P75 FCP ≤2500, TTI ≤3000
```

---

## Risk Notes

| Risk | Mitigation |
|------|------------|
| Migrating flat `stories` → `projectStories` | One-time `convex/migrations/backfillProjects.ts` |
| 2283-line `app/page.tsx` refactor breaks UX | Strangler: new routes first, keep `/` until parity |
| Share page CRUD is live in prod | Priority fix in Phase 5.4 |
| No Clerk keys yet | Block Phase 1 on env provisioning |
| Estimator perf on mobile | Test P75 on throttled Lighthouse early |

---

## Suggested Stub Files (non-destructive)

```
convex/lib/estimator.ts       — computeEstimate() signatures
convex/lib/customFunctions.ts — authedQuery/authedMutation shells
lib/export/pdf.ts            — re-export wrapper pointing to ExportPanel logic
types/estimation.ts          — EstimateModel, CostLine, EstimateResult types
```

These illustrate the plan without rewriting existing modules.
