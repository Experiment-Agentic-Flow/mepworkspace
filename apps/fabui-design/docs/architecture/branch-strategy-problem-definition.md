# Branch Strategy & Data Layer Problem Definition

> **Status:** Problem defined — direction emerging, ready for solution design  
> **Date:** 2026-06-15  
> **Author:** Design team

---

## What fabui-design IS

fabui-design is a **permanent prototype / design sandbox**. It is **never shipped to customers as production software** — the real, production app is the separate `fabui` app. fabui-design exists to design, validate, and communicate features that devs then rebuild in `fabui`.

This is a critical framing: because fabui-design never goes to production, **data correctness, backend integrity, and "real" architecture are NOT hard constraints**. Everything can be mock. The only thing that matters is that it _looks and behaves convincingly_ for design exploration, dev reference, and user testing.

It serves **three purposes simultaneously**:

1. **Design exploration tool** — where new features are conceived, prototyped, and iterated
2. **Dev reference** — the guide developers follow when building the real fabui app (they look at code, interact with the deployed prototype, and receive docs/specs)
3. **User testing vehicle** — deployable versions shared with users to validate features

### Audiences

- **Internal** — PMs, stakeholders, dev team (Trimble)
- **External** — customers and field testers who validate features before they're built for production

### Deployment targets

| Target             | URL                                            | Trigger                                     | Audience       |
| ------------------ | ---------------------------------------------- | ------------------------------------------- | -------------- |
| Dev site           | `https://dev-fabui-design.mepdevelopment.net/` | Auto-deploy on merge to `develop`           | Internal       |
| External share-out | `https://fabui-design.trimbleplatform.net/`    | Manual build & deploy (triggered by Adrian) | External users |

### Branch & deployment flow today

```
feature/FAB-design-wip ──(merge)──► develop ──(auto-deploy)──► dev site (internal)
        │
        └──(cut a release branch)──► release/FAB-design-May26 ──(manual build)──► external site
```

- `feature/FAB-design-wip` is the main working branch and the canonical dev reference.
- It merges into the shared monorepo `develop`, which auto-deploys to the internal dev site.
- For an external test, a release branch is cut from WIP — and that's where the divergence pain begins.

### How dev handoff works today

Devs receive user stories and Jira tickets generated from fabui-design features. They then open the WIP branch to see the UI in action, study the code patterns, and replicate them in the production fabui app. This means the **WIP branch must always be the canonical reference** for how features should look and behave.

---

## The Conflict

These three purposes pull in different directions:

- **Design exploration** wants freedom — experiment, break things, use placeholder data, try multiple approaches.
- **Dev reference** wants stability — the WIP branch is what devs look at, so it needs to be coherent and navigable.
- **External testing** wants controlled snapshots — specific features, with data that makes them work correctly, deployed every couple of months for real users to evaluate.

Today there is **no mechanism to separate these concerns**. They all live on one branch, and the only way to produce a controlled external version is to cut a release branch — which immediately begins diverging.

---

## The Current State

### `feature/FAB-design-wip` — the playground branch (and dev reference)

- Latest UI innovations (viewer sorting, side panels, floating overlays, card layouts)
- Uses **auto-detection** to find assemblies from model spools
- Generic mock data (~200 projects, simplified WPs)
- Data interconnection is **loose** — components work independently but aren't deeply linked

### `release/FAB-design-May26` — the most recent external test version

- UI frozen at a point-in-time (older layouts, dropdown-based WP create, fixed grid columns)
- Uses a **curated seed registry** (5,600 lines of hand-crafted fabrication data)
- Real Trimble Connect project IDs, TC-gated project list (~2 curated projects)
- Data interconnection is **tight** — WPs → assemblies → models → BOM all linked

> **The fate of this branch is central to the problem.** It contains valuable, hard-to-recreate data work (the seed registry, TC integration, tight entity linking) that makes demos compelling. Deciding whether to bring that work forward into WIP, or treat WIP's looser approach as the future, is part of what this document needs to resolve.

---

## The Problem

### 1. Can't merge features independently into develop

Everything is tangled on one big branch. We can't take "just the WP sorting feature" or "just the viewer filter" and merge it to develop independently — it depends on the data layer, which depends on the mock strategy, which affects other features.

**Consequence:** We can't deploy individual features to the external site for isolated user tests. It's always all-or-nothing.

### 2. Can't create external test versions without creating branches

The only way to produce a controlled "version" for external testing is to cut a release branch (like `release/FAB-design-May26`). But then:

- The branch immediately starts diverging from WIP
- Hotfixes go to the release branch but not back to WIP
- New features on WIP can't reach the release branch without conflict
- Every new test = new branch = more divergence = more pain
- This happens every couple of months, and each time is harder than the last

### 3. Two incompatible data strategies block reconciliation

The branches took fundamentally different approaches to how data is sourced and connected:

| Aspect           | May26 (Seed Registry)                    | WIP (Live Inference)                       |
| ---------------- | ---------------------------------------- | ------------------------------------------ |
| Assembly source  | Pre-loaded from a curated seed file      | Auto-detected from model spools at runtime |
| Project list     | 2 real TC-gated projects                 | 200+ generic mock projects                 |
| WP data richness | Tags, materials, dates, workshop, status | Name, dates, color, status only            |
| TC integration   | Real Trimble Connect UUIDs               | Fake placeholder IDs                       |

**Emerging direction:** Because every external test needs believable, interconnected data (generic mocks aren't convincing enough for real users), the **seed-registry approach should be the foundation**. Live inference can remain as an additional capability, but rich, curated data is the baseline an external version is built on. This means the valuable data work currently trapped in `release/FAB-design-May26` needs to be brought forward into WIP rather than abandoned.

### 4. No self-service version control for the external deployment

- The dev site (internal) is fine showing everything — no gating needed there
- But the external site needs a controlled feature set with appropriate test data
- The existing `FeatureFlagsApi` (Trimble Platform / Statsig) requires backend access the design team doesn't have
- Adrian (lead engineer) triggers the external build manually, but it's unclear whether the pipeline supports build-time configuration
- Currently the only mechanism for "show X but not Y" is maintaining separate branches

### 5. Design work can't flow to dev cleanly

Because features can't be isolated:

- Dev can't start building a feature until the ENTIRE branch is "ready"
- Or dev has to reverse-engineer a specific feature from a tangled branch
- There's no clean "here's feature X in isolation, build this" handoff

---

## What We're Trying to Solve

### Must have

- **Single branch** — WIP stays the source of truth for dev reference. No more release branches that diverge.
- **External version control** — ability to produce a version for `fabui-design.trimbleplatform.net` with specific features and appropriate data, without cutting a new branch.
- **Contained test data** — each external version includes data that makes the tested features work correctly (not broken or empty states).
- **Dev handoff continuity** — WIP branch remains where devs look for UI patterns, code reference, and feature behavior.

### Nice to have

- Multiple simultaneous external versions for different test groups (only if complexity allows).
- Design/PM team can configure what's in a version without needing Adrian every time.
- Data strategy decision (seed vs. live inference) doesn't block the versioning solution.

---

## What a "Version" Means

A version for external testing is:

- A **snapshot** from the WIP branch at a point in time
- **Mostly additive** — generally "everything stable so far," with the occasional ability to **hide a feature** that isn't ready or isn't relevant to a specific test
- Built on **rich, interconnected data** (seed-registry quality) as the baseline — every external test needs believable data
- With **contained data** that exercises the tested features correctly (realistic connections between entities, no broken/empty states)
- Deployed to the external site every **couple of months**
- Typically one version live at a time (multiple simultaneous tests are a stretch goal)

Because versions are mostly additive with occasional hiding, the mechanism doesn't need a complex feature-combination matrix — it needs a **sensible default (show stable features) plus a way to switch specific features off** for a given build.

---

## Summary

```
TODAY:
  WIP branch ──────────── dev site (auto, everything visible, OK for internal)
       │
       └── cut release branch ──── external site (manual, controlled)
                 │
                 └── immediately diverges, pain begins

IDEAL:
  WIP branch ──────────── dev site (auto, everything visible, OK for internal)
       │
       └── [some mechanism] ──── external site (controlled features + data)
                                  without creating a new branch
```

The mechanism we need solves: **"how to produce a deployable version with specific features and appropriate data from the single WIP branch, every couple of months, for external user testing."**

---

## Why This Is Easier Than It Looks

Because fabui-design is a **permanent prototype that never ships to production**, several constraints that would normally make this hard simply don't apply:

- **No production data integrity** — mock data is fine forever; we can shape it however demos need.
- **No backend dependency** — we don't need the real `FeatureFlagsApi` / Statsig; a lightweight, self-contained mechanism (build flag, environment config, or local toggle) is acceptable.
- **Low frequency** — versions ship every couple of months, so the mechanism doesn't need to be slick or fully automated; it just needs to be reliable and self-service-ish.
- **Internal can see everything** — only the external site needs gating, halving the problem.

This means the solution space is wide: build-time configuration, environment-driven feature sets, or a curated "demo data + feature toggle" layer are all viable without touching production infrastructure.

---

## Resolved Direction

- **Data strategy:** Seed-registry (rich, interconnected) is the foundation. `feature/FAB-design-MergeTest` already contains the May26 seed-registry + TC merge work; remaining effort is validation and branch promotion process.
- **Version shape:** Mostly additive snapshots with the ability to hide specific features — a default-on feature set with selective off switches, not a combination matrix.
- **Gating scope:** Only the external site needs feature control; the internal dev site can show everything.
- **Mechanism constraints:** Self-contained (no production `FeatureFlagsApi`/Statsig backend), low-frequency, prototype-grade.
- **Implementation direction:** Environment-driven `FeatureVisibilityService` with local preview/override controls in Settings, plus route/nav/in-page gating in one centralized mechanism.

## Open Questions

1. Governance and hygiene: what cadence should we use to review and remove stale visibility flags (currently proposed: each external shareout prep)?
2. Branch/process formalization: what is the team decision for promoting `feature/FAB-design-MergeTest` as canonical WIP after validation?

---

## Technical Context (from branch analysis)

### Files that are identical between branches

- NgRx core: `actions.ts`, `effects.ts`, `reducer.ts` (the store skeleton)

### Key files that diverge

- `assembly.effects.ts` — completely different assembly loading strategies
- `mock-database.data.ts` — different project sets and gating logic
- `model-work-packages.mock.ts` — now present in `feature/FAB-design-MergeTest` (5,600+ line seed registry)
- `+state/service.ts` — May26 gates projects via TC, WIP returns all
- `assembly.model.ts` — May26 has richer WP fields (tags, materials, dates)
- `viewer-integration.service.ts` — different assembly detection approaches

### Files deleted in WIP (present only in May26)

- **Update:** these files are present again in `feature/FAB-design-MergeTest` as part of the merge-forward effort:
  - `mock-data/model-work-packages.mock.ts`
  - `mappers/map-fab-item-to-work-package.ts`
  - `services/wp-focus-context.service.ts`

---

## Next Steps

1. Finalize and roll out the feature-visibility implementation (`FeatureVisibilityService` + route/nav/in-page gating + Settings controls).
2. Validate merged seed-registry/TC behavior in `feature/FAB-design-MergeTest` and decide branch promotion workflow.
3. Adopt flag governance checklist for shareout prep (remove stale flags, reset local overrides, verify external preview).
