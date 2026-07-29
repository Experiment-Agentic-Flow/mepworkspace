---
name: specs-quality-review
description: Quality gates, scoring formula, and required output format for Spec document review. Use when validating a generated Spec document for completeness, accuracy, and implementation-readiness. Consumed by Spec Reviewer and any other agent or flow that needs to evaluate a Spec document.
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

- [ ] Header block present (ticket key, goal, complexity, link to BRIEF) and all required sections present: Implementation Plan, Risks, Acceptance Criteria, Security Notes (Open Questions optional; Overview and Requirements must NOT be restated — they live in the BRIEF)
- [ ] No unresolved `{placeholder}` syntax anywhere in the document
- [ ] At least 2 concrete file paths with real library/module references (no invented paths) in the Implementation Plan
- [ ] Security Notes section contains a table with at least 1 named threat vector and a corresponding mitigation strategy

### Important Gates — each failure deducts 8 points

<!-- 7 important gates — output template uses {x}/7 -->

- [ ] Acceptance criteria are testable (not vague or subjective) and cover all Functional Requirements
- [ ] Implementation Plan phases contain anchor links into `CONTEXT-{JIRA_KEY}.md` (e.g., `[see details](CONTEXT-{KEY}.md#data-layer-changes)`)
- [ ] If backend services required: Implementation Plan references `CONTEXT-{JIRA_KEY}.md#api-contracts` or `#backend-service-dependencies`
- [ ] Component/service names are concrete (not generic placeholders like `MyComponent` or `MyService`)
- [ ] Non-functional requirements (performance, accessibility) are documented in `BRIEF-{JIRA_KEY}.md`
- [ ] Implementation Plan is traceable to requirements: for Bug/Regression Bug the fix phase references root cause; for all types at least one phase maps to each FR in the BRIEF
- [ ] Each FR in the BRIEF has at least one corresponding acceptance criterion in the Acceptance Criteria section

### Optional Gates — informational only, no score impact

<!-- 5 optional gates — output template uses {x}/5 -->

- [ ] Open Questions section present and numbered (when genuine unknowns exist)
- [ ] CONTEXT anchor links resolve to headings that exist in the Technical Context file
- [ ] Epic or Spike-specific sections present when `issueType` is Epic or Spike
- [ ] Security Notes table includes a "Status" column value (Covered / Guard required / Review needed) for each row
- [ ] For Bug/Regression Bug: Acceptance Criteria includes a criterion confirming the specific regression scenario no longer reproduces

## Scoring Formula

```
qualityScore = 100
  − (critical_failures × 20)
  − (important_failures × 8)
  (clamped to 0–100)
```

## Quality Bucket Thresholds

| Score Range | `qualityBucket` | Orchestrator Action                                |
| ----------- | --------------- | -------------------------------------------------- |
| 70 – 100    | `proceed`       | Continue to COMPLETE                               |
| 40 – 69     | `iterate`       | Return to Specs Writer for revision (max 2 cycles) |
| 0 – 39      | `abort`         | Hard stop — requires human review                  |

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
**Optional Gates**: {x}/5 passed (informational)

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
