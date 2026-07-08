# scope-playground

Scope Playground turns messy scope conversations into client-safe proposal workspaces: projects, stories, estimate profiles, scenario comparisons, immutable share links, CSV/PDF exports, and optional Stripe deposit checkout.

## Current v1 shape

Implemented locally and covered by automated gates:

- Next.js 16 App Router
- Clerk sign-in/sign-up with Convex auth bridge
- Convex backend with org-scoped users, org members, projects, stories, estimates, snapshots, and payment status
- Project/story workspaces under `/projects`
- Scenario comparison under `/projects/[id]/estimate`
- Public marketing/pricing pages: `/marketing`, `/pricing`
- Public share routes: `/share/[snapshotId]`; legacy `/shared/[slug]` redirects
- Client-safe snapshot redaction, CSV export, PDF export, and deposit CTA
- Playwright E2E, Jest unit tests, ESLint, Convex codegen/typecheck, prod audit, and Lighthouse budget scripts

Production Go/No-Go remains tracked in `planning/CHECKLIST_RELEASE.md`. At the time of this README update, production deployment is blocked on real Vercel/Clerk/Stripe/domain configuration, not local code gates.

## Source of truth

- TaskMaster: `.taskmaster/tasks/tasks.json`
- Release checklist: `planning/CHECKLIST_RELEASE.md`
- Implementation plan: `planning/IMPLEMENTATION_PLAN.md`
- Repo facts: `planning/FACTS.json`
- Progress ledger: `planning/PROGRESS.md`
- DEPTH method: `docs/DEPTH_METHOD.md`

## Local setup

```bash
pnpm install
cp .env.example .env.local
```

Fill `.env.local` with real values. Do not commit secrets.

Required for normal local app work:

```bash
NEXT_PUBLIC_CONVEX_URL=https://your-deployment.convex.cloud
CONVEX_DEPLOYMENT=dev:your-deployment
CLERK_JWT_ISSUER_DOMAIN=https://your-clerk-subdomain.clerk.accounts.dev
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your-clerk-publishable-key
CLERK_SECRET_KEY=your-clerk-secret-key
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/
```

Optional for Stripe deposit/billing flows:

```bash
STRIPE_SECRET_KEY=your-stripe-secret-key
STRIPE_WEBHOOK_SECRET=your-stripe-webhook-secret
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your-stripe-publishable-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Convex auth uses `convex/auth.config.ts` and expects Clerk JWTs with `applicationID: "convex"`. Configure the matching Clerk JWT template/issuer before production smoke testing.

## Development

```bash
pnpm run dev
```

This runs Next.js and Convex together. For focused backend/type work:

```bash
pnpm exec convex codegen
pnpm run typecheck
```

## Verification

Fast full local release gate used by agents:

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

Current known non-blocking warnings:

- Next.js warns that the `middleware` file convention is deprecated in favor of `proxy`.
- E2E uses explicit dummy Clerk values plus `NEXT_PUBLIC_E2E_AUTH_STUB=true`; Clerk logs development-key attribution warnings, but the E2E path is stub-gated.
- `pnpm audit --prod --audit-level high` exits 0 while still reporting low/moderate vulnerabilities.
- Lighthouse budget currently targets `/projects` with the E2E auth stub.

## Auth and public routes

Public routes are configured in `middleware.ts`:

- `/sign-in/*`
- `/sign-up/*`
- `/marketing/*`
- `/pricing/*`
- `/share/*`
- `/shared/*`

Other app routes are protected. Signed-in users are provisioned through `components/AuthProvisioner.tsx`, which calls Convex user/org provisioning functions.

## Deployment notes

Production requires Vercel/Convex/Clerk/Stripe envs to be set outside the repo:

- Convex production URL and deploy key
- Clerk publishable key, secret key, issuer/JWT template, and allowed redirects/origins
- Stripe secret key and webhook secret if deposits/billing are enabled
- Target domain ownership/assignment in Vercel

Do not mark `planning/CHECKLIST_RELEASE.md` as Go until live production smoke tests pass for auth, project creation, estimate/snapshot/share, exports, deposit webhook if enabled, and domain/SSL.