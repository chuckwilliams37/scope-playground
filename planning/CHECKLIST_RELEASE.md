# Scope Playground v1 — Release Checklist

**Domain:** ludumvitae.cloud · **Stack:** Vercel + Convex + Clerk + optional Stripe

**Current decision:** NO-GO for public production cutover.

Reason: local implementation and automated quality gates are green, but production deployment is blocked because the target domain and required production secrets are not configured for this repo's Vercel project. See TaskMaster Task 11 and `planning/PROGRESS.md`.

---

## Local implementation status

- [x] Clerk auth + Convex identity bridge implemented
- [x] Organizations and org memberships implemented
- [x] Project/story workspaces implemented
- [x] Cost lines and estimation profiles implemented
- [x] Scenario A/B/C comparison implemented
- [x] Immutable snapshots and public share route implemented
- [x] Legacy `/shared/[slug]` redirects to `/share/[slug]`
- [x] CSV export includes stories, cost lines, scenario totals
- [x] PDF export renders 20+ story proposal under budget in tests
- [x] Public marketing page implemented at `/marketing`
- [x] Public pricing page implemented at `/pricing`
- [x] Three-click first value moment implemented at `/onboarding/value-moment`
- [x] Stripe deposit checkout slice implemented locally/test-mode
- [x] Stripe webhook parser and idempotent Convex payment update path implemented
- [x] README, docs README, and `.env.example` aligned to current release state

---

## Automated evidence from latest release-gate pass

Latest full gate passed locally:

```bash
pnpm run typecheck
pnpm run lint
pnpm run test --runInBand
CI=1 pnpm run test:e2e
pnpm run build:ci
pnpm audit --prod --audit-level high
git diff --check
pnpm run perf:lighthouse:ci
```

Observed evidence:

- Jest: 10 suites passed, 83 tests passed
- Playwright: 10 tests passed
- Build: Next production build passed with Convex codegen/typecheck
- Audit: `pnpm audit --prod --audit-level high` exited 0; still reports 2 low + 3 moderate vulnerabilities
- Lighthouse CI target: `http://127.0.0.1:3102/projects`
  - Performance: 0.99
  - Accessibility: 1.00
  - Best Practices: 0.96
  - SEO: 1.00
  - FCP: ~757ms, threshold 2500ms
  - TTI: ~2272ms, threshold 3000ms

Known non-blocking local warnings:

- Next.js warns that `middleware` convention is deprecated in favor of `proxy`.
- E2E uses dummy Clerk values plus explicit auth stub; Clerk logs dev-key attribution warnings.
- ESLint exits 0 with three existing warnings: two React hook dependency warnings in `app/page.tsx`, one anonymous default export warning in `convex/auth.config.ts`.

---

## Vercel

- [x] Existing Vercel project discovered: `scope-playground`
- [x] Repo linked locally to Vercel project `scope-playground`
- [x] Local production build succeeds without TypeScript errors
- [x] Install command should use pnpm because repo has `pnpm-lock.yaml`
- [x] Build command should run `pnpm run build` (`convex codegen && next build`)
- [ ] Production branch/env/project settings verified in Vercel UI
- [ ] Preview deployments verified on PRs
- [ ] `ludumvitae.cloud` assigned to this Vercel project
- [ ] Live Vercel deployment smoke-tested

### Vercel Env Vars

Required before Go:

| Variable | Environment | Status |
|----------|-------------|--------|
| `NEXT_PUBLIC_CONVEX_URL` | Production, Preview | present in Vercel env listing |
| `CONVEX_DEPLOY_KEY` | Production, Preview | present in Vercel env listing |
| `CONVEX_SITE_URL` | Production | present in Vercel env listing |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Production, Preview | missing/blocking |
| `CLERK_SECRET_KEY` | Production, Preview | missing/blocking |
| `CLERK_JWT_ISSUER_DOMAIN` | Production, Preview | not verified/blocking |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | Production | not verified/blocking |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Production | not verified/blocking |
| `NEXT_PUBLIC_SITE_URL` | Production | not verified/blocking for Stripe redirects |
| `STRIPE_SECRET_KEY` | Production | optional, not verified |
| `STRIPE_WEBHOOK_SECRET` | Production | optional, not verified |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Production | optional, not verified |

---

## Convex

- [x] Local Convex codegen/typecheck passes
- [x] Schema includes users, organizations, orgMembers, projects, projectStories, costLines, estimationProfiles, snapshots, stripeEvents
- [x] Public/internal no-arg functions covered by Convex args validators where lint enforces them
- [x] Org-scoped project/story/cost-line/profile operations use custom auth/org wrappers
- [x] Public snapshot lookup is read-only and excludes private org mutation access
- [ ] Production Convex deploy completed and verified
- [ ] Production Convex env `CLERK_JWT_ISSUER_DOMAIN` verified
- [ ] Existing production data migration plan executed if any legacy data exists

---

## Domain: ludumvitae.cloud

- [ ] Domain added to the correct Vercel project for this app
- [ ] Apex `ludumvitae.cloud` DNS verified
- [ ] `www.ludumvitae.cloud` DNS/canonical redirect verified
- [ ] SSL certificate issued
- [ ] Clerk allowed origins updated with `https://ludumvitae.cloud`
- [ ] Clerk redirect URLs configured for production domain
- [ ] Smoke test: `https://ludumvitae.cloud` loads estimator/app entry
- [ ] Smoke test: `https://ludumvitae.cloud/share/{slug}` loads read-only snapshot

Current target: `scope.ludumvitae.cloud` on Vercel project `scope-playground`. Apex `ludumvitae.cloud` must not be touched. Attempting to add the subdomain is currently blocked because the latest `scope-playground` production deployment failed; the deployment fails because Convex production env `CLERK_JWT_ISSUER_DOMAIN` is missing.

---

## Security

- [x] Clerk middleware protects non-public app routes
- [x] Public route allowlist is explicit: sign-in, sign-up, marketing, pricing, share, shared redirect
- [x] Org scoping enforced on core project/story/cost-line/profile Convex APIs
- [x] Snapshot payload redaction has automated tests
- [x] `/share/[snapshotId]` is read-only in the public page
- [x] Stripe secret usage is server-only in `lib/payments/stripe.ts` and API routes
- [x] `.env.example` uses non-secret placeholders
- [ ] Public snapshot rate limiting reviewed/implemented
- [ ] Production CSP/CORS headers reviewed
- [ ] Live client bundle checked against production envs for secret leakage

---

## Exports

- [x] CSV export includes stories, cost lines, scenario totals
- [x] CSV client-safe tests pass
- [x] PDF renders 20+ stories in automated test
- [x] PDF generation completes under 3 seconds in automated test
- [x] PDF test asserts file size under 2 MB
- [x] Snapshot share page offers CSV + PDF download buttons

---

## Stripe / Billing

- [x] Isolated Stripe helpers in `lib/payments/stripe.ts`
- [x] Deposit checkout API route implemented at `/api/payments/deposit`
- [x] Stripe webhook route implemented at `/api/webhooks/stripe`
- [x] Webhook extracts `checkout.session.completed` paid deposits
- [x] Convex mutation marks snapshot deposit paid
- [x] `stripeEvents` table provides idempotent event processing
- [x] Pricing page includes subscription CTA and deposit positioning
- [ ] Real Stripe test-mode account/env connected in Vercel
- [ ] Signed webhook tested with real Stripe CLI or dashboard event
- [ ] Test card end-to-end checkout completed against live preview/production URL
- [ ] Live keys swapped only at go-live

Stripe remains optional for v1 launch, but production billing is not live-verified.

---

## Performance Go/No-Go

- [x] Lighthouse CI script implemented
- [x] Lighthouse FCP budget passed locally (`~757ms < 2500ms`)
- [x] Lighthouse TTI budget passed locally (`~2272ms < 3000ms`)
- [x] Playwright happy-path tests pass locally/CI-script path
- [ ] Real production Lighthouse run on final domain
- [ ] Estimator route bundle budget reviewed on final production build

---

## CI / Quality Gate

- [x] `.github/workflows/ci.yml` runs lint, test, build, Playwright, and Lighthouse budget
- [x] `.github/workflows/security.yml` exists for audit/security checks
- [x] `@convex-dev/eslint-plugin` installed and enforcing args validators
- [x] `pnpm run test --runInBand` passes
- [x] `.env.example` documents required keys without real secrets
- [ ] GitHub Actions run verified after pushing current local commits

---

## Documentation

- [x] `README.md` updated with setup, env, verification, deployment notes
- [x] `docs/README.md` current source links fixed
- [x] `.env.example` updated
- [x] `planning/` artifacts committed and maintained
- [x] TaskMaster reflects v1 backlog status: 16 done, 1 blocked

---

## Go / No-Go Criteria

| Criterion | Required | Status |
|-----------|----------|--------|
| Auth + org scoping implemented locally | Yes | ✅ |
| Auth + org scoping live on production domain | Yes | ⬜ blocked |
| Project CRUD with stories | Yes | ✅ |
| POINTS + T&M + REVSHARE profiles | Yes | ✅ |
| Scenario A/B/C compare | Yes | ✅ |
| Immutable snapshot + public share | Yes | ✅ local, ⬜ production smoke blocked |
| CSV + PDF export | Yes | ✅ |
| Lighthouse FCP < 2.5s | Yes | ✅ local, ⬜ production run blocked |
| Lighthouse TTI < 3s | Yes | ✅ local, ⬜ production run blocked |
| Stripe deposit | No/optional | ✅ local/test-mode helpers, ⬜ live Stripe smoke not done |
| ludumvitae.cloud SSL live | Yes | ⬜ blocked |

**Go decision:** NO-GO.

All local implementation and automated gates are green, but required production rows are blocked by domain assignment and missing production Clerk/Stripe verification.

---

## Remaining production unblock steps

1. Keep apex `ludumvitae.cloud` untouched; use `scope.ludumvitae.cloud` as the immediate launch target.
2. Set Convex production env `CLERK_JWT_ISSUER_DOMAIN` for deployment `youthful-capybara-843`.
3. Add/verify production Clerk envs in Vercel project `scope-playground`.
4. Configure Clerk allowed origins and redirect URLs for `https://scope.ludumvitae.cloud`.
5. Deploy current branch to Vercel and Convex production.
6. Add/verify `scope.ludumvitae.cloud` on the `scope-playground` Vercel project.
7. If Stripe deposits are enabled, add Stripe envs and verify a signed webhook/test-card flow.
8. Run live smoke tests:
   - homepage/app entry
   - sign-in/sign-up
   - project creation
   - estimate comparison
   - snapshot share link
   - CSV/PDF export
   - Lighthouse on production route
7. Update this checklist from NO-GO to GO only after those live checks pass.

---

## Rollback Plan

1. Revert Vercel deployment to previous production build.
2. Keep Convex schema backward-compatible during migration window.
3. Keep DNS TTL <= 300s before cutover for fast rollback.
4. Snapshots are immutable; no rollback needed for existing shared proposal payloads.
