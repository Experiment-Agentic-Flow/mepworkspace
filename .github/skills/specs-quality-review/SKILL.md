---
name: specs-quality-review
description: Quality gates, scoring formula, and required output format for Spec document review. Use when validating a generated Spec document for completeness, accuracy, and implementation-readiness. Consumed by Angular Reviewer (Spec Review Mode) and any other agent or flow that needs to evaluate a Spec document.
---

# Specs Quality Review

Single source of truth for Spec document validation. Any agent evaluating a `docs/specs/{JIRA_KEY}/SPEC-*.md` file MUST apply this skill instead of defining its own gates or scoring.

## Detection — When to Apply This Skill

Apply this skill (instead of the standard code-diff review) when:
- Input is a file path matching `docs/specs/*/SPEC-*.md`, **or**
- The invoking prompt explicitly states "validate spec quality" or "spec quality review"

The standard PR risk-scoring formula and PR review template do **NOT** apply in this mode.

## Quality Gates

<!-- Keep gate counts below in sync with the output template's {x}/N placeholders -->

### Critical Gates — each failure deducts 20 points

<!-- 4 critical gates — output template uses {x}/4 -->
- [ ] All required sections present: Overview, Background & Context, Requirements, Technical Architecture, Security Analysis, Implementation Plan, Testing Strategy
- [ ] No unresolved `{placeholder}` syntax anywhere in the document
- [ ] At least 2 concrete file paths with real library/module references (no invented paths)
- [ ] Security Analysis section contains at least 1 named threat vector with a corresponding mitigation strategy

### Important Gates — each failure deducts 8 points

<!-- 7 important gates — output template uses {x}/7 -->
- [ ] Acceptance criteria are testable (not vague or subjective)
- [ ] Implementation Plan has numbered steps with at least 1 concrete code snippet
- [ ] If backend services required: API contracts section contains real endpoint paths and DTO field definitions
- [ ] Component/service names are concrete (not generic placeholders like `MyComponent` or `MyService`)
- [ ] Non-functional requirements (performance, accessibility) are present
- [ ] Implementation Plan is traceable to requirements or root cause: for Bug/Regression Bug the fix approach directly addresses the root cause identified in Section 4; for all types at least one Implementation Plan phase maps to each Functional Requirement in Section 3.1
- [ ] Testing Strategy scenarios cover all Functional Requirements: each FR in Section 3.1 has at least one corresponding named test scenario in Section 7 (generic catch-all entries without FR mapping do not satisfy this gate)

### Optional Gates — informational only, no score impact

<!-- 4 optional gates — output template uses {x}/4 -->
- [ ] Nx generator commands include all flags with real populated values
- [ ] Before/after code snippets present for file modifications
- [ ] Epic or Spike-specific sections present when `issueType` is Epic or Spike
- [ ] Code snippets in Implementation Plan use Angular 21+ patterns (`input()`, `output()`, `inject()`, `@if`/`@for`, `takeUntilDestroyed()`, `ChangeDetectionStrategy.OnPush`; no `*ngIf`, `*ngFor`, or constructor-parameter injection)

## Scoring Formula

```
qualityScore = 100
  − (critical_failures × 20)
  − (important_failures × 8)
  (clamped to 0–100)
```

## Quality Bucket Thresholds

| Score Range | `qualityBucket` | Orchestrator Action |
|-------------|-----------------|---------------------|
| 70 – 100    | `proceed`        | Continue to COMPLETE |
| 40 – 69     | `iterate`        | Return to Specs Writer for revision (max 2 cycles) |
| 0 – 39      | `abort`          | Hard stop — requires human review |

## Required Output Format

**REQUIRED**: Return this exact structure. The Orchestrator parses `qualityBucket` and `qualityScore` from this output — do not alter key names or heading levels.

```markdown
## Spec Quality Review: {SPEC_FILENAME}

**Ticket**: {JIRA_KEY}  
**Issue Type**: {issueType}  
**qualityScore**: {0–100}  
**qualityBucket**: proceed | iterate | abort

### Gate Results

**Critical Gates**: {x}/4 passed  
**Important Gates**: {x}/7 passed  
**Optional Gates**: {x}/4 passed (informational)

#### Failed Critical Gates
- {gate name}: {specific issue found}

#### Failed Important Gates
- {gate name}: {specific issue found}

#### Passed Gates
- {gate name} ✅

### Findings

{Prioritized list of issues found, with specific section references and remediation guidance}

### Decision

**{PROCEED | ITERATE | ABORT}** — {1–2 sentence rationale}
```
