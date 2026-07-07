# Scope Playground v1 — Gap Analysis

| Feature | Status | Where in code | Delta to v1 | Risk |
|---------|--------|---------------|-------------|------|
| Auth (email/magic link) | **missing** | `users.clerkId` in schema only; comments in `convex/stories.ts`, `app/shared/[slug]/page.tsx` | Integrate Clerk (or Convex Auth); protect all mutations; session → user mapping | **High** — blocks org scoping and paid proposals |
| Orgs / Teams | **missing** | No `orgs` or `members` tables | Add `organizations`, `orgMembers`; scope all project data by `orgId` | **High** — multi-tenant data leakage without this |
| Project CRUD | **partial** | Flat `stories` table; `sharedProjects` for share copies; no `projects` entity | Add `projects` table with org scope; nest stories under project; tags + risk fields | **High** — current model is global stories, not per-project |
| Stories (AC, points, risk, tags) | **partial** | `stories` has title, points, acceptanceCriteria; no `risk` or `tags` | Add `risk` (enum), `tags` (string[]), `persona`/`context` fields; project-scoped queries | Medium |
| Cost lines (fixed/hourly/license/contingency) | **missing** | Cost only via `contributorCost` in settings | Add `costLines` table + UI editor; roll into estimator totals | Medium |
| Estimation profiles (POINTS / T&M / REVSHARE) | **missing** | Single contributor-cost model in `app/page.tsx` `calculateMetrics()` | Add `estimationProfiles` table; `computeEstimate()` with three models | **High** — core v1 differentiator |
| Estimator totals (base, contingency, tax) | **partial** | `totalCost`, overhead breakdown in metrics; no tax/contingency lines | Extend estimator; separate contingency % and tax %; scenario compare | Medium |
| Scenario A/B/C compare | **partial** | MVP/Lovable presets + localStorage scenarios; no side-by-side compare | Persist scenarios in Convex; add compare view with 3 columns | Medium |
| Snapshots (immutable) | **missing** | `scenarios` mutable; `sharedProjects` is live copy | Add `snapshots` table (frozen JSON blob + hash); no update mutations | **High** — proposals must not drift |
| Public read-only share page | **partial** | `/shared/[slug]` exists but **allows CRUD** (`updateSharedStory`, `deleteSharedStory`) | Read-only query path; strip mutations from share page; use snapshot ID | **High** — security/trust issue |
| CSV export | **exists** | `utils/export/csv.ts`, tests in `tests/export/` | Wire to project/snapshot context; add cost-line columns | Low |
| PDF export | **exists** | `components/ExportPanel.tsx` (jsPDF client-side) | Move generation server-side or optimize; snapshot-branded template | Medium — 20+ stories may exceed 3s client render |
| Stripe deposit checkout | **partial** | `stripe` in package.json; `convex/payments.ts` mock flow | `lib/payments/stripe.ts` + webhook; optional v1 | Low (optional) |
| Perf FCP <2.5s / TTI <3s | **missing** | 2283-line client `app/page.tsx`; no perf tests | Split routes, RSC, dynamic imports, Lighthouse CI | **High** — monolith likely fails budget |
| Convex auth on all mutations | **missing** | Zero `ctx.auth.getUserIdentity()` checks | Custom function wrappers per Convex rules | **High** |
| `.env.example` completeness | **partial** | Only ClickUp keys documented | Add Convex, Clerk, Stripe, domain vars | Low |
| CI / release pipeline | **missing** | No `.github/workflows` | Add build + lint + test + Lighthouse gate | Medium |
| Documentation accuracy | **partial** | `docs/README.md` has broken links; no v1 launch doc | Fix links; add launch checklist cross-ref | Low |

## Contradictions / Tech Debt

1. **Share page claims read-only** (`app/shared/[slug]/page.tsx` banner) but wires create/update/delete mutations.
2. **Scenario share URL mismatch**: `scenarios.generateShareableLink` returns `/shared/{shareId}` but page route expects `sharedProjects.slug`, not scenario `shareId`.
3. **Dual estimation engines**: `app/page.tsx` `calculateMetrics()` vs `lib/metricsUtils.js` — different formulas.
4. **Scenarios saved to localStorage** in UI while Convex `scenarios` API exists but is unused from main page.
5. **Schema `users` table** references Clerk but no Clerk package installed or middleware.
6. **No shadcn** despite v1 spec; custom Tailwind is fine but plan should not assume shadcn components exist.

## Summary

| Category | Exists | Partial | Missing |
|----------|--------|---------|---------|
| Auth & Orgs | 0 | 1 | 2 |
| Data Model | 0 | 3 | 4 |
| Estimation | 0 | 3 | 2 |
| Sharing | 0 | 2 | 1 |
| Exports | 2 | 0 | 0 |
| Payments | 0 | 1 | 0 |
| Perf & Ops | 0 | 1 | 3 |

**Honest v1 readiness: ~35%** — strong UI prototype for scope matrix + exports; weak on auth, orgs, fee models, immutable proposals, and performance.
