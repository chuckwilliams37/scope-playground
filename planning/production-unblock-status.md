# Scope Playground Production Unblock Status

Updated: 2026-07-08T05:48:37.126139-04:00

## Current target

Immediate launch target: `scope.ludumvitae.cloud`

Constraints honored:

- Apex `ludumvitae.cloud` was not touched or reassigned.
- Only subdomain work was attempted.
- `scope.nerdofmouth.com` remains a future candidate after external DNS is configured.
- Stripe remains optional unless envs already exist.

## Subtask 11.2 — Clerk + Convex production auth smoke

Status: blocked.

Evidence:

```bash
vercel env ls
```

The Vercel project `scope-playground` currently has only these env names configured:

- `NEXT_PUBLIC_CONVEX_URL`
- `CONVEX_DEPLOY_KEY`
- `CONVEX_SITE_URL`

Missing/unverified for production auth:

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `CLERK_JWT_ISSUER_DOMAIN`
- Clerk allowed origin for `https://scope.ludumvitae.cloud`
- Clerk sign-in/sign-up redirect URLs for `https://scope.ludumvitae.cloud`

Attempted production deploy:

```bash
vercel --prod --yes
```

Result: failed during Convex upload/codegen because Convex production env is missing `CLERK_JWT_ISSUER_DOMAIN`:

```text
Environment variable CLERK_JWT_ISSUER_DOMAIN is used in auth config file but its value was not set.
```

Convex dashboard target from the error:

```text
https://dashboard.convex.dev/d/youthful-capybara-843/settings/environment-variables?var=CLERK_JWT_ISSUER_DOMAIN
```

Because production deployment failed, Vercel also refused to assign `scope.ludumvitae.cloud`:

```text
Error: Your project’s latest production deployment has errored. Therefore, the domain cannot be assigned. (400)
```

## Subtask 11.3 — Optional Stripe test-mode smoke

Status: documented as optional / not enabled.

Current Vercel env listing does not include:

- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`

Per user instruction, Stripe is optional unless envs are present. No live Stripe smoke was attempted because the project cannot currently deploy and Stripe envs are absent.

Next setup steps if/when Stripe is desired:

1. Create/select the Stripe account for NerdOfMouth or Scope Playground.
2. Add test-mode envs to the target Vercel project.
3. Configure webhook endpoint: `https://scope.ludumvitae.cloud/api/webhooks/stripe`.
4. Complete a test checkout with `4242 4242 4242 4242`.
5. Confirm Convex snapshot payment status and idempotent `stripeEvents` handling.

## Subtask 11.4 — Final production UX smoke

Status: blocked.

Reason: no successful production deployment exists for the current code, and `scope.ludumvitae.cloud` cannot be assigned until production deployment succeeds.

Local UX/evidence remains green from previous gates:

- Marketing page implemented.
- Pricing page implemented.
- Three-click value moment implemented.
- Playwright local suite passed.
- Lighthouse local budget passed.

Production UX smoke still must be run after auth/domain deployment is unblocked.

## Required external inputs to finish Task 11

1. Set Convex production env `CLERK_JWT_ISSUER_DOMAIN` for deployment `youthful-capybara-843`.
2. Add Clerk production keys to Vercel project `scope-playground`.
3. Configure Clerk allowed origins/redirects for `https://scope.ludumvitae.cloud`.
4. Re-run `vercel --prod --yes`.
5. Add/verify `scope.ludumvitae.cloud` on the `scope-playground` project.
6. Run production auth/share/export/Lighthouse smoke tests.
7. Optionally configure Stripe test-mode envs and run deposit smoke.

## Chuck UX principle check

- Cognitive load: 8/10 — blockers are separated by provider and next action.
- Agency: 9/10 — exact external actions are listed without pretending completion.
- Recovery: 9/10 — failed deployment gives a concrete Convex env URL/variable.
- Predictability: 8/10 — launch target and future NoM candidate are clear.
- “So what?”: 9/10 — production No-Go is now tied to one primary blocker: missing production auth envs.
