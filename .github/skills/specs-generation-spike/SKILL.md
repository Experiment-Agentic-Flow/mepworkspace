---
name: specs-generation-spike
description: Compact section templates for Spike Spec documents. 6-section format: Objective & Background, Timebox & Experiment Plan, Backend Service Dependencies (optional), Success/Failure Criteria, Minimal Repro Steps, Recommended Follow-up Stories.
---

# Specs Generation — Spike

Compact section templates for Spike Spec documents. A Spike Spec is an experiment plan — state what will be learned, how, and what decisions the results unlock. Keep it scannable in under 10 minutes.

Spec filename: `SPEC-{JIRA_KEY}-Spike.md`

Every Spike Spec MUST begin with a YAML frontmatter block (see schema in `specs-workflow-routing/SKILL.md`):

```yaml
---
issueKey: { JIRA_KEY }
issueType: Spike
title: { Primary question this spike answers }
complexity: Low | Medium | High
backendValidationOverride: false
qualityScore: null
qualityBucket: null
failedImportantGates: []
status: pending
---
```

---

## Section Reference

| #   | Section                       | Required fields                                                                          | Gate                                                        |
| --- | ----------------------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| 1   | Objective & Background        | Primary Question, Secondary Questions, Success Definition, Background                    | Primary question answerable within timebox                  |
| 2   | Timebox & Experiment Plan     | Start/End dates, Effort, ≥2 Experiments (Objective + Approach + Expected Outcome + Time) | Total experiment time ≤ timebox                             |
| 3   | Backend Service Dependencies  | Services table, Key Endpoints, Auth setup                                                | Omit section if no backend needed                           |
| 4   | Success/Failure Criteria      | Success checkboxes, Failure checkboxes, Metrics                                          | All criteria measurable                                     |
| 5   | Minimal Repro Steps           | Numbered steps to run each experiment, Code Locations                                    | Steps are executable without extra context                  |
| 6   | Recommended Follow-up Stories | Table: Title, Purpose, Effort, Labels; Next Steps per outcome                            | Each story references which experiment result it depends on |

---

## Section 1 — Objective & Background

```markdown
## 1. Objective & Background

- **Primary Question**: {Core question this spike answers}
- **Secondary Questions**: {Related unknowns}
- **Success Definition**: {What "successful research" looks like}

**Background**: {Why this spike is needed now; what decisions depend on results}
```

---

## Section 2 — Timebox & Experiment Plan

```markdown
## 2. Timebox & Experiment Plan

**Timebox**: {N dev days} (Start: {date} — End: {date})

1. **{Experiment Title}**
   - Objective: {What are we testing}
   - Approach: {How we test it}
   - Expected Outcome: {What success looks like}
   - Time: {hours}
```

---

## Section 3 — Backend Service Dependencies (omit if not applicable)

```markdown
## 3. Backend Service Dependencies

| Service | Environment | Base URL | Auth   |
| ------- | ----------- | -------- | ------ |
| {Name}  | dev         | `{url}`  | {type} |

Key endpoints, DTOs, and auth setup from Technical Context.
```

---

## Section 4 — Success/Failure Criteria

```markdown
## 4. Success/Failure Criteria

**Success** (spike is successful if):

- [ ] {Specific, measurable criterion}

**Failure** (spike inconclusive if):

- [ ] {Specific blocking issue}

**Metrics**: {Metric}: {How to measure}
```

---

## Section 5 — Minimal Repro Steps

```markdown
## 5. Minimal Repro Steps

1. {Step} — e.g., `git checkout {branch}`
2. {Step} — e.g., `npm ci --legacy-peer-deps`
3. Run Experiment 1: `{command}` — Expected: {output}

**Code Locations**:

- Experiment 1: `libs/{domain}/{feature}/src/lib/{file}.ts`
```

---

## Section 6 — Recommended Follow-up Stories

```markdown
## 6. Recommended Follow-up Stories

| Title              | Purpose                      | Effort   | Labels                            |
| ------------------ | ---------------------------- | -------- | --------------------------------- |
| `FR-{ID}`: {Title} | {Learning from Experiment N} | {points} | `domain:{domain}`, `type:feature` |

**Next Steps**: Positive → {action}; Negative → {action}; Inconclusive → {action}
```
