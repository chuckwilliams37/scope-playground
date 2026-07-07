# Scope Playground v1 — Release Checklist

**Domain:** ludumvitae.cloud · **Stack:** Vercel + Convex + Clerk (+ optional Stripe)

---

## Vercel

- [ ] Project created and linked to `scope-playground-1` repo
- [ ] Production branch set (e.g. `main`)
- [ ] Build command: `npm run build` (runs `convex codegen && next build`)
- [ ] Install command: `pnpm install` or `npm install` (align with lockfile — repo has `pnpm-lock.yaml`)
- [ ] Node.js version ≥ 20 set in project settings
- [ ] Environment variables added (see below)
- [ ] Preview deployments enabled for PRs
- [ ] Build succeeds without TypeScript errors
- [ ] `vercel.json` reviewed (`maxDuration: 30` on app routes)

### Vercel Env Vars

| Variable | Environment | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_CONVEX_URL` | Production, Preview | Yes |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Production, Preview | Yes |
| `CLERK_SECRET_KEY` | Production, Preview | Yes |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | Production | Yes (`/sign-in`) |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Production | Yes (`/sign-up`) |
| `STRIPE_SECRET_KEY` | Production | Optional |
| `STRIPE_WEBHOOK_SECRET` | Production | Optional |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Production | Optional |

---

## Convex

- [ ] Production deployment created (`npx convex deploy` — **production only, after testing**)
- [ ] `CONVEX_DEPLOY_KEY` added to Vercel for CI deploys
- [ ] Schema migrated: `organizations`, `orgMembers`, `projects`, `projectStories`, `costLines`, `estimationProfiles`, `snapshots`
- [ ] Data migration run: flat `stories` → `projectStories` (if existing prod data)
- [ ] All public functions have `args` + `returns` validators
- [ ] Auth checks on every mutation via custom functions
- [ ] `npx convex dev` used during development (not deploy)
- [ ] Cron jobs registered: snapshot cleanup, temp data cleanup
- [ ] Convex env vars set: `CLERK_JWT_ISSUER_DOMAIN` (or equivalent per Clerk+Convex docs)

---

## Domain (ludumvitae.cloud)

- [ ] Domain added in Vercel → Project → Settings → Domains
- [ ] Apex `ludumvitae.cloud` → Vercel A record (`76.76.21.21`) or CNAME flatten
- [ ] `www.ludumvitae.cloud` → CNAME `cname.vercel-dns.com` (choose canonical: apex or www)
- [ ] SSL certificate issued (automatic via Vercel)
- [ ] Redirect non-canonical host to canonical (e.g. www → apex)
- [ ] Clerk allowed origins updated with `https://ludumvitae.cloud`
- [ ] Clerk redirect URLs configured for production domain
- [ ] Smoke test: `https://ludumvitae.cloud` loads estimator
- [ ] Smoke test: `https://ludumvitae.cloud/share/{slug}` loads read-only snapshot

---

## Security

- [ ] All mutations require authenticated user (`ctx.auth.getUserIdentity()`)
- [ ] Org scoping enforced on every project/story/cost-line query
- [ ] `/share/[snapshotId]` is **read-only** — no create/update/delete mutations callable from client
- [ ] Snapshot slugs are unguessable (≥10 char alphanumeric)
- [ ] Rate limiting on public snapshot views (Convex or Vercel middleware)
- [ ] Client-safe redaction applied to all public snapshot payloads
- [ ] No secrets in client bundle (Stripe secret server-only)
- [ ] CORS / CSP headers reviewed for share pages
- [ ] Deprecated `/shared/[slug]` CRUD path removed or gated

---

## Exports

- [ ] CSV export includes stories, cost lines, scenario totals
- [ ] CSV client-safe mode passes existing tests (`npm run test:clientsafe`)
- [ ] PDF renders correctly for 20+ stories
- [ ] PDF generation completes in **< 3 seconds** for 20-story proposal
- [ ] PDF file size reasonable (< 2 MB per optimization guide)
- [ ] Snapshot share page offers CSV + PDF download buttons

---

## Stripe (Optional)

- [ ] Stripe account in test mode connected
- [ ] `STRIPE_SECRET_KEY` and webhook secret in env
- [ ] Checkout Session creates deposit for snapshot
- [ ] Webhook `checkout.session.completed` updates snapshot/payment status
- [ ] Test card `4242 4242 4242 4242` completes flow end-to-end
- [ ] Stripe live keys swapped only at go-live

---

## Performance Go/No-Go

- [ ] Lighthouse P75 **FCP < 2.5s** on `/projects/{id}/estimate`
- [ ] Lighthouse P75 **TTI < 3.0s** on `/projects/{id}/estimate`
- [ ] Lighthouse run on throttled mobile (Moto G4 / Slow 4G)
- [ ] No single client bundle > 500 KB gzipped for estimator route
- [ ] Playwright happy-path test passes in CI

---

## CI / Quality Gate

- [ ] `.github/workflows/ci.yml` runs lint + test + build on PR
- [ ] `@convex-dev/eslint-plugin` enabled
- [ ] `npm run test` passes (Jest)
- [ ] No floating promises in Convex functions
- [ ] `.env.example` documents all required keys

---

## Documentation

- [ ] `README.md` updated with setup, env, deploy steps
- [ ] `docs/README.md` broken links fixed
- [ ] `planning/` artifacts committed (FACTS, GAP, PLAN, SEED, CHECKLIST)
- [ ] Taskmaster tasks reflect v1 backlog

---

## Go / No-Go Criteria

| Criterion | Required | Status |
|-----------|----------|--------|
| Auth + org scoping live | Yes | ⬜ |
| Project CRUD with stories | Yes | ⬜ |
| POINTS + T&M + REVSHARE profiles | Yes | ⬜ |
| Scenario A/B/C compare | Yes | ⬜ |
| Immutable snapshot + public share | Yes | ⬜ |
| CSV + PDF export | Yes | ⬜ |
| Lighthouse P75 FCP < 2.5s | Yes | ⬜ |
| Lighthouse P75 TTI < 3s | Yes | ⬜ |
| Stripe deposit | No (optional) | ⬜ |
| ludumvitae.cloud SSL live | Yes | ⬜ |

**Go decision:** All "Yes" rows must be ✅. Optional Stripe can ship in v1.1.

---

## Rollback Plan

1. Revert Vercel deployment to previous production build
2. Convex: keep schema backward-compatible during migration window
3. DNS: TTL ≤ 300s before cutover for fast rollback
4. Snapshots are immutable — no rollback needed for shared proposals
