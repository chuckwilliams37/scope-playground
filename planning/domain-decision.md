# Scope Playground Domain Decision

Updated: 2026-07-08T05:45:10.300344-04:00

## Decision

Use `scope.ludumvitae.cloud` as the best-guess immediate production candidate for Scope Playground, with `scope.nerdofmouth.com` as the preferred future NerdOfMouth-aligned candidate after DNS is configured.

Do **not** touch or reassign apex `ludumvitae.cloud`.

## Why this is the best current choice

Chuck approved only subdomain work on `ludumvitae.cloud` and explicitly said not to touch the apex. `scope.ludumvitae.cloud` is the cleanest immediate candidate because:

- It keeps the apex untouched.
- `ludumvitae.cloud` already uses Vercel nameservers.
- DNS for `scope.ludumvitae.cloud` already resolves to Vercel edge IPs.
- It reads clearly: a proposal/scope workspace under the Ludum Vitae umbrella.
- It preserves agency: the URL can later move to `scope.nerdofmouth.com` if NerdOfMouth becomes the product home.

`scope.nerdofmouth.com` is brand-aligned but requires external DNS work because `nerdofmouth.com` currently uses Namecheap/registrar nameservers, not Vercel nameservers.

## Evidence gathered

Read-only checks run:

```bash
vercel whoami
vercel projects ls
vercel domains ls
vercel domains inspect ludumvitae.cloud
vercel domains inspect scope.ludumvitae.cloud
vercel domains inspect nerdofmouth.com
vercel domains inspect scope.nerdofmouth.com
dig +short A/CNAME scope.ludumvitae.cloud scope.nerdofmouth.com app.nerdofmouth.com proposals.nerdofmouth.com scopeplayground.com scopeplayground.io getscopeplayground.com proposalplayground.com
```

Observed:

- Vercel account: `chuck3`, team/project scope: `lv-core`.
- This repo is linked to Vercel project `scope-playground`.
- `ludumvitae.cloud` is on Vercel nameservers and currently assigned to project `ludumvitae.com`.
- `scope.ludumvitae.cloud` resolves to Vercel edge IPs but was not assignable yet because `scope-playground` latest production deployment is errored.
- `nerdofmouth.com` is assigned to project `nerdofmouth-com`, but its nameservers are registrar/Namecheap (`dns1.registrar-servers.com`, `dns2.registrar-servers.com`).
- `scope.nerdofmouth.com` has no active DNS and Vercel says it needs `A scope.nerdofmouth.com 76.76.21.21` or Vercel nameservers.
- `scopeplayground.com` resolves to `162.255.119.124`, so it appears registered/parked. Treat ownership/availability as `UNCERTAIN` until checked at registrar.
- `scopeplayground.io`, `getscopeplayground.com`, `tryscopeplayground.com`, and `proposalplayground.com` returned no DNS answers in this environment; DNS non-answer is not registrar availability proof.

Attempted safe action:

```bash
vercel domains add scope.ludumvitae.cloud
```

Result:

```text
Error: Your project’s latest production deployment has errored. Therefore, the domain cannot be assigned. (400)
```

## Current blocker

Before `scope.ludumvitae.cloud` can be assigned to `scope-playground`, the Vercel project needs a successful latest production deployment. Current Vercel env listing for `scope-playground` contains only:

- `NEXT_PUBLIC_CONVEX_URL`
- `CONVEX_DEPLOY_KEY`
- `CONVEX_SITE_URL`

Missing/unverified production auth envs remain blocker inputs:

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `CLERK_JWT_ISSUER_DOMAIN`
- Clerk allowed origins/redirect URLs

## Chuck UX principle check

- Launch safety: 8/10 — subdomain-only path avoids apex disruption; still blocked by failed production deploy.
- Domain clarity: 8/10 — `scope.ludumvitae.cloud` is understandable and reversible.
- Reversibility: 9/10 — can later point `scope.nerdofmouth.com` without changing product code.
- User trust: 8/10 — calm, purpose-specific subdomain; stronger NerdOfMouth alignment can come later.

## Recommendation

1. Keep `scope.ludumvitae.cloud` as the immediate launch target.
2. Do not touch apex `ludumvitae.cloud`.
3. Use `scope.nerdofmouth.com` later if NerdOfMouth becomes the product front door; add `A scope.nerdofmouth.com 76.76.21.21` in the current DNS provider first.
4. Do not buy standalone domains until positioning is settled; if needed, check registrar availability for `getscopeplayground.com` and `tryscopeplayground.com`.
