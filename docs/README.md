# Scope Playground Documentation

This directory contains supporting docs for the current Scope Playground v1 release gate plus historical implementation notes.

## Current release sources

Use these first when checking current scope, status, and release readiness:

- [README](../README.md) - local setup, routes, verification, deployment notes
- [DEPTH Method](DEPTH_METHOD.md) - execution/review framework
- [FACTS.json](../planning/FACTS.json) - machine-readable repo inventory
- [IMPLEMENTATION_PLAN.md](../planning/IMPLEMENTATION_PLAN.md) - implementation plan and file map
- [CHECKLIST_RELEASE.md](../planning/CHECKLIST_RELEASE.md) - production Go/No-Go checklist
- [PROGRESS.md](../planning/PROGRESS.md) - dated progress and blocker ledger
- [SEED_DATA.json](../planning/SEED_DATA.json) - estimation profile/project fixtures
- TaskMaster source: `../.taskmaster/tasks/tasks.json`

## Current v1 feature areas

- Clerk + Convex auth and user provisioning
- Organizations and memberships
- Project and story workspaces
- Estimation profiles and cost lines
- Scenario comparison
- Immutable public snapshots
- CSV/PDF exports
- Public marketing and pricing pages
- Optional Stripe deposit checkout/webhook plumbing
- CI, Playwright, Jest, audit, and Lighthouse verification gates

## Directory structure

- [implementation/](implementation/) - implementation notes and historical changes
- [analysis/](analysis/) - problem analysis and solution exploration
- [guides/](guides/) - procedures and how-tos
- [quick-reference/](quick-reference/) - compact references and fixes

Some older docs describe pre-release implementation history. Treat code, TaskMaster, `planning/CHECKLIST_RELEASE.md`, and the root README as current truth when they disagree with older notes.