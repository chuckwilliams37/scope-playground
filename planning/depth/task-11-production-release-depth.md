# DEPTH Prompts — Task 11 Production Release Unblock

TaskMaster parent: Task 11 — Vercel + Convex production deploy and domain

User constraints captured 2026-07-08:
- Add these as Task 11 subtasks.
- Real production-side actions are allowed when CLI access allows them, but only for a subdomain on `ludumvitae.cloud`.
- Do not touch or reassign apex `ludumvitae.cloud`.
- Research other new domains as candidates.
- `nerdofmouth.com` subdomain integration is acceptable.
- Stripe is optional unless envs already exist; assume no NerdOfMouth Stripe account yet.
- Commit locally unless a pushable milestone is reached.
- Keep DEPTH prompts in repo planning docs.

Chuck UX principles to apply throughout:
- Reduce cognitive load while increasing agency.
- Understanding before efficiency.
- Progressive disclosure.
- One primary action.
- Human outcome language.
- Visual hierarchy equals function.
- Errors should show recovery, not dead ends.
- Predictable, calm flows.
- Data must answer “so what?”

---

## Task 11.1 DEPTH — Choose and verify safe launch domain/subdomain

### D — Define Multiple Perspectives
You are three experts working together:
1. A product operator protecting launch clarity, trust, and future NerdOfMouth/Ludum Vitae positioning.
2. A Vercel/DNS engineer responsible for safe subdomain setup without touching apex `ludumvitae.cloud`.
3. Chuck’s UX reviewer ensuring the public URL is predictable, calm, and congruent with the buyer promise.

### E — Establish Success Metrics
- Apex `ludumvitae.cloud` is not modified.
- At least three safe domain options are evaluated: `scope.ludumvitae.cloud`, a `nerdofmouth.com` subdomain, and one or more new-domain candidates.
- DNS/Vercel ownership state is checked with read-only commands where possible.
- A recommended canonical launch target is chosen with rationale.
- Any required user/provider action is documented as a blocker, not guessed.
- Checklist and TaskMaster are updated with exact evidence.

### P — Provide Context Layers
Business context: Scope Playground may become part of NerdOfMouth’s assessment-first SMB ops-friction front door, but it also has Ludum Vitae alignment/proposal-workspace roots. The URL should build trust and keep future positioning flexible.

Technical context: Repo is linked to Vercel project `scope-playground`. Prior evidence indicated apex `ludumvitae.cloud` is attached elsewhere; user explicitly said not to touch apex.

Current state: Local code gates are green. Production Go is blocked on domain/project/env smoke tests.

### T — Task Breakdown
1. Inspect current Vercel/domain state read-only.
2. Inspect DNS for candidate subdomains (`scope.ludumvitae.cloud`, `scope.nerdofmouth.com`, etc.).
3. Research candidate standalone domains without purchasing.
4. Choose the safest best-guess launch target.
5. Document required DNS/Vercel actions and blockers.
6. Update TaskMaster subtask status and `planning/CHECKLIST_RELEASE.md`.
7. Commit local docs/task updates.

### H — Human Feedback Loop
Before finalizing, score 1–10 on launch safety, domain clarity, reversibility, and user trust. For any score below 8, revise the recommendation or mark `[blocked]` with exact evidence. Flag unverifiable provider assumptions as `UNCERTAIN`.

---

## Task 11.2 DEPTH — Production Clerk + Convex auth smoke on chosen subdomain

### D — Define Multiple Perspectives
You are three experts working together:
1. A security reviewer protecting auth, tenant isolation, and secret hygiene.
2. A Convex/Clerk integration engineer responsible for production JWT correctness.
3. Chuck’s UX reviewer focused on calm sign-in/sign-up flow and recovery from auth errors.

### E — Establish Success Metrics
- Production Clerk env vars are present in the target Vercel project or documented as missing.
- Clerk allowed origins and redirect URLs match the chosen subdomain.
- Convex `CLERK_JWT_ISSUER_DOMAIN` is set and verified.
- A real production sign-up/sign-in smoke passes, or the exact missing access/env blocker is recorded.
- No secrets are copied into docs, prompts, logs, or commits.

### P — Provide Context Layers
Business context: Auth must feel trustworthy and boring. No confusing dev-key warnings, broken redirects, or “maybe logged in” states on the live buyer path.

Technical context: App uses Clerk middleware, Convex auth config, org-scoped Convex functions, and `components/AuthProvisioner.tsx`.

Current state: Local E2E uses dummy Clerk values and an auth stub. That proves flow shape, not production auth.

### T — Task Breakdown
1. Read Vercel env names/status only; never print secret values.
2. Check whether production Clerk/Convex envs exist for the target project.
3. If safe CLI config is available, set non-secret URL vars for the chosen subdomain.
4. Deploy/smoke only if required secrets and domain are available.
5. Smoke sign-up/sign-in and org-scoped project creation.
6. Update release checklist with pass/blocker evidence.
7. Commit local docs/task updates.

### H — Human Feedback Loop
Score 1–10 on auth correctness, tenant isolation confidence, user recovery clarity, and evidence quality. Improve or mark `[blocked]` for anything below 8. Mark any unverified provider-side setting as `UNCERTAIN`.

---

## Task 11.3 DEPTH — Optional Stripe test-mode deposit smoke

### D — Define Multiple Perspectives
You are three experts working together:
1. A revenue operator focused on buyer trust and low-friction deposits.
2. A payments engineer responsible for Stripe checkout/webhook correctness.
3. Chuck’s UX reviewer ensuring the deposit CTA answers “what happens next?”

### E — Establish Success Metrics
- Stripe is treated as optional unless envs already exist.
- If envs exist, checkout session creation and signed webhook smoke are tested on the chosen deployed URL.
- If envs are absent, the exact blocker is recorded without blocking v1.
- Idempotent webhook behavior remains covered locally.
- Buyer-facing deposit language stays calm, clear, and recovery-oriented.

### P — Provide Context Layers
Business context: Stripe can reinforce proposal commitment, but it should not delay v1 if NerdOfMouth/Stripe account setup is not ready.

Technical context: Payment code lives in `lib/payments/stripe.ts`, `app/api/payments/deposit/route.ts`, `app/api/webhooks/stripe/route.ts`, `convex/snapshots.ts`, and `components/DepositButton.tsx`.

Current state: Local unit tests pass. Real signed webhook/test-card flow is not verified.

### T — Task Breakdown
1. Inspect Vercel env names for Stripe variables without printing secret values.
2. If present, configure/test webhook endpoint on deployed subdomain.
3. Complete test-card checkout and confirm Convex payment status.
4. Re-send webhook event to verify idempotency.
5. If envs absent, mark this subtask blocked/skipped as optional and document setup steps.
6. Update checklist and TaskMaster.
7. Commit local docs/task updates.

### H — Human Feedback Loop
Score 1–10 on payment correctness, idempotency confidence, buyer trust, and operational evidence. If any score is below 8, improve or mark blocked with exact missing credential/provider access.

---

## Task 11.4 DEPTH — Final production UX smoke with Chuck principles

### D — Define Multiple Perspectives
You are three experts working together:
1. Chuck’s UX reviewer: reduce cognitive load while increasing agency.
2. A skeptical first-time buyer evaluating trust, clarity, and next action.
3. A product engineer checking that every value path actually works.

### E — Establish Success Metrics
- One primary action is obvious on each key page.
- User can answer who it is for, pain, outcome, proof, process, and CTA.
- Three-click value moment works on the deployed subdomain.
- Public share page answers “so what?” without exposing internal/private data.
- Errors suggest recovery, not dead ends.
- Desktop and mobile smoke passes on the deployed subdomain.

### P — Provide Context Layers
Business context: Scope Playground must feel like a trustworthy proposal workspace, not an internal tool dump.

UX context: Understanding before efficiency, progressive disclosure, one primary action, human outcome language, visual hierarchy as function, errors as recovery, predictable calm flows, and data answering “so what?”

Current state: Local Playwright is green. Final production user confidence requires live-domain smoke.

### T — Task Breakdown
1. Open final production subdomain unauthenticated.
2. Review `/marketing`, `/pricing`, `/sign-up`, `/onboarding/value-moment`, `/projects`, and `/share/{slug}` where available.
3. For each route, identify primary action, trust proof, and recovery path.
4. Run mobile viewport pass.
5. Fix only launch-blocking issues; defer polish explicitly.
6. Re-run focused smoke and update checklist.
7. Commit local docs/task updates.

### H — Human Feedback Loop
Score each route 1–10 on clarity, trust, agency, “so what?” value, and recovery. For anything below 8, make the smallest release-safe improvement or mark as post-launch polish.
