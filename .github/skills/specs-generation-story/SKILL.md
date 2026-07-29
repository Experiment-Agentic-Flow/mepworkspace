---
name: specs-generation-story
description: Compact section templates for Story, Task, Bug, and Regression Bug Spec documents. Compact Header + 5-section format: Implementation Plan (anchor links to CONTEXT), Open Questions (optional), Risks, Acceptance Criteria, Security Notes. Overview and full Requirements live in the BRIEF.
---

# Specs Generation — Story / Task / Bug / Regression Bug

Compact section templates for Spec documents. Implementation details (code snippets, DTOs, before/after diffs) live in `CONTEXT-{JIRA_KEY}.md` and are referenced from the Implementation Plan via anchor links.

Spec filename: `SPEC-{JIRA_KEY}.md`

---

## Section Reference

| #   | Section             | Required fields                                               | Gate                                                    |
| --- | ------------------- | ------------------------------------------------------------- | ------------------------------------------------------- |
| —   | Header              | Ticket key, Goal (1 sentence), Complexity, link to BRIEF      | Always present                                          |
| 1   | Implementation Plan | Phases with real file paths + anchor links to CONTEXT         | ≥1 phase per FR in BRIEF; all paths grounded in CONTEXT |
| 2   | Open Questions      | Numbered list, each with owner and blocking/non-blocking flag | Omit section entirely if none                           |
| 3   | Risks               | ≤5 bullets: Risk — Likelihood — Mitigation                    | At least 1 risk present                                 |
| 4   | Acceptance Criteria | Flat checkbox list: functional + security + technical         | Testable; each FR from BRIEF covered                    |
| 5   | Security Notes      | Table: Threat Vector \| Mitigation \| Status                  | ≥1 row present                                          |

---

## Header block

Replace Sections 1 and 2. Requirements live in the BRIEF — do not restate them.

```markdown
---
issueKey: { JIRA_KEY }
issueType: Story
title: { 1-sentence goal }
complexity: Low | Medium | High | Very High
backendValidationOverride: false
qualityScore: null
qualityBucket: null
failedImportantGates: []
status: pending
---

# SPEC-{JIRA_KEY}

**Ticket**: {JIRA_KEY} | **Goal**: {1-sentence goal} | **Complexity**: Low | Medium | High | Very High

> Full requirements: [BRIEF-{JIRA_KEY}.md](BRIEF-{JIRA_KEY}.md)
```

---

## Section 1 — Implementation Plan (anchor-link pattern)

List phases with real file paths. Link each step to the corresponding section in `CONTEXT-{JIRA_KEY}.md`. No inline code snippets — code lives in the CONTEXT.

```markdown
## 1. Implementation Plan

### Phase 1: Setup

1. {Nx library generation or infrastructure change} — [see details](CONTEXT-{JIRA_KEY}.md#data-layer-changes)

### Phase 2: Data Layer

1. Update `{StateInterface}` — `libs/.../{name}.state.ts` — [see details](CONTEXT-{JIRA_KEY}.md#data-layer-changes)
2. Add `{actionName}` action — `libs/.../{name}.actions.ts` — [see details](CONTEXT-{JIRA_KEY}.md#data-layer-changes)
3. Update `{FacadeName}` — `libs/.../{name}.facade.ts` — [see details](CONTEXT-{JIRA_KEY}.md#data-layer-changes)

### Phase 3: Components

1. Modify `{ComponentName}` — `libs/.../{name}.component.ts` — [see details](CONTEXT-{JIRA_KEY}.md#component-changes)
2. Update template — `libs/.../{name}.component.html` — [see details](CONTEXT-{JIRA_KEY}.md#component-changes)

### Phase 4: Integration

1. Update routing — `apps/{app}/src/app/app.routes.ts` — [see details](CONTEXT-{JIRA_KEY}.md#component-changes)

### Phase 5: Tests

- Unit tests for all modified files — 100% coverage required (see `CLAUDE.md` Testing section)
```

**CONTEXT anchor targets** — the Tech Researcher produces these exact headings in `CONTEXT-{JIRA_KEY}.md`:

| CONTEXT heading                                      | Anchor                          |
| ---------------------------------------------------- | ------------------------------- |
| `## Data Layer Changes`                              | `#data-layer-changes`           |
| `## Component Changes`                               | `#component-changes`            |
| `## API Contracts`                                   | `#api-contracts`                |
| `## Backend Service Dependencies`                    | `#backend-service-dependencies` |
| `## Security Considerations`                         | `#security-considerations`      |
| `## Regression Analysis` _(Bug/Regression Bug only)_ | `#regression-analysis`          |

**Bug / Regression Bug**: Include a "Root Cause Fix" phase that references `CONTEXT-{JIRA_KEY}.md#regression-analysis` (Regression Bug) or the root cause section of the CONTEXT.

---

## Section 2 — Open Questions (optional)

Omit this section entirely if there are no open questions.

```markdown
## 2. Open Questions

1. {Question} — Owner: {name or team} — Blocking: Yes | No
2. {Question} — Owner: {name or team} — Blocking: Yes | No
```

---

## Section 3 — Risks

```markdown
## 3. Risks

- **{Risk title}**: {Description} — Likelihood: Low|Medium|High — Mitigation: {Strategy}
- **{Risk title}**: {Description} — Likelihood: Low|Medium|High — Mitigation: {Strategy}
```

---

## Section 4 — Acceptance Criteria

```markdown
## 4. Acceptance Criteria

**Functional**:

- [ ] {Testable criterion mapped to FR from BRIEF}
- [ ] {Testable criterion mapped to FR from BRIEF}

**Technical** (see `CLAUDE.md` for full list):

- [ ] All tests pass; 100% coverage for new code
- [ ] No Nx dependency graph violations
- [ ] No console errors or warnings
- [ ] Passes linting

**Security** (see `.github/instructions/security.instructions.md` for full checklist):

- [ ] {Feature-specific security criterion}
```

**Bug / Regression Bug**: Add one additional criterion under **Functional** confirming the fix:

```markdown
- [ ] {specific regression scenario} no longer reproduces
```

---

## Section 5 — Security Notes

```markdown
## 5. Security Notes

> Full security checklist: `.github/instructions/security.instructions.md`

| Threat Vector                                 | Mitigation                                              | Status                                     |
| --------------------------------------------- | ------------------------------------------------------- | ------------------------------------------ |
| {e.g., XSS via user input in {field}}         | {e.g., Angular template binding only; no `[innerHTML]`} | {Covered / Guard required / Review needed} |
| {e.g., Unauthorized route access to /{route}} | {e.g., `CanActivate` guard implemented}                 | {Guard required}                           |
```

---

## What belongs in BRIEF, CONTEXT, and SPEC

| Content                                                             | Lives in                                        |
| ------------------------------------------------------------------- | ----------------------------------------------- |
| Problem statement, user stories, FRs, NFRs, acceptance criteria     | `BRIEF-{KEY}.md`                                |
| Before/after code snippets and diffs                                | `CONTEXT-{KEY}.md`                              |
| Full DTO and interface definitions                                  | `CONTEXT-{KEY}.md`                              |
| NgRx state/actions/reducer/selectors/facade implementation          | `CONTEXT-{KEY}.md`                              |
| Nx generator commands with full flag sets                           | `CONTEXT-{KEY}.md`                              |
| Routing configuration code                                          | `CONTEXT-{KEY}.md`                              |
| Security checklist (full)                                           | `.github/instructions/security.instructions.md` |
| Technical acceptance criteria (full)                                | `CLAUDE.md`                                     |
| Implementation sequence + file paths + risks + acceptance checklist | `SPEC-{KEY}.md`                                 |
