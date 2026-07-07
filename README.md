# scope-playground

An interactive drag-and-drop interface for prioritizing features, estimating project effort, and collaboratively shaping MVP scope. Built for agencies, freelancers, and product teams who want to turn complex scope planning into a fast, visual, and client-friendly proposal workflow.

## v1 production target

Scope Playground v1 is being built for `ludumvitae.cloud` with:

- Next.js 15 App Router
- Convex backend
- Clerk auth with magic-link capable sign-in/sign-up routes
- Tailwind-only custom UI; no shadcn dependency
- TaskMaster backlog in `.taskmaster/tasks/tasks.json`
- DEPTH loop documented in `docs/DEPTH_METHOD.md`

Source-of-truth planning files live in `planning/`:

- `planning/FACTS.json`
- `planning/GAP_ANALYSIS.md`
- `planning/IMPLEMENTATION_PLAN.md`
- `planning/SEED_DATA.json`
- `planning/CHECKLIST_RELEASE.md`

## Local setup

```bash
pnpm install
cp .env.example .env.local
```

Fill `.env.local` with real Convex and Clerk values:

```bash
NEXT_PUBLIC_CONVEX_URL=https://your-deployment.convex.cloud
CONVEX_DEPLOYMENT=dev:your-deployment
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=<your-clerk-secret-key>
CLERK_JWT_ISSUER_DOMAIN=https://your-clerk-subdomain.clerk.accounts.dev
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/
```

Convex uses `convex/auth.config.ts` and expects Clerk JWTs with `applicationID: "convex"`. Configure the matching Clerk JWT template / issuer in the Convex dashboard before production smoke testing.

## Development

```bash
pnpm run dev
```

This runs Next.js and Convex together. During focused backend work, run Convex code generation directly:

```bash
pnpm exec convex codegen
```

## Verification

Fast local verification currently used by agents:

```bash
pnpm exec tsc --noEmit
NEXT_PUBLIC_CONVEX_URL=https://bright-panda-123.convex.cloud NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_dummy pnpm run build
pnpm run test
```

`pnpm run lint` is still a known follow-up item: the repo script uses deprecated `next lint` and prompts for config. Task 8/9 should replace it with a committed ESLint CLI configuration and Convex ESLint rules.

## Auth routes

- `/sign-in` — Clerk sign-in
- `/sign-up` — Clerk sign-up
- `/share/*` and legacy `/shared/*` remain public for proposal links
- Other app routes are protected by `middleware.ts`

Signed-in users are provisioned through `components/AuthProvisioner.tsx`, which calls `convex/users.upsertMe` and stores users by Clerk subject (`users.by_clerkId`).
