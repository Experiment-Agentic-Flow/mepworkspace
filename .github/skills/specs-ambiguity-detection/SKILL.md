---
name: specs-ambiguity-detection
description: Checklist and schema for surfacing architectural assumptions and ticket ambiguities discovered during technical research.
---

# Specs Ambiguity Detection

Tech Researcher agents run this skill in two passes:

1. **Pre-analysis pass** (after Stage 2 complexity escalation, before step 2b codebase analysis): enumerate the top 3–5 architectural assumptions being made based on the BRIEF alone.
2. **Post-analysis pass** (after step 2b codebase analysis): add any ticket ambiguities that only become visible against the code — e.g., an AC scoped to a component that doesn't own the relevant logic.

Record all findings in the CONTEXT YAML frontmatter `assumptions` block before writing the file.

---

## Assumption Registry Schema

Place this block in the YAML frontmatter of `CONTEXT-{KEY}.md`:

```yaml
assumptions:
  - id: A1
    type: architectural # architectural | ticket-ambiguity
    blocking: false
    confidence: high # high | medium | low
    text: 'Assuming ComponentX owns this feature based on existing routing'
    resolution: null # set when the Resolution Attempt Protocol below resolves this before recording
    evidence: null # file path / grep result / git log reference that resolved it, if any
  - id: A2
    type: ticket-ambiguity
    blocking: true
    confidence: high
    text: 'AC3 targets ComponentY but ComponentY is read-only; no owner identified'
    resolution: null
    evidence: null
```

### Field definitions

| Field        | Values                                                  | Meaning                                                                                     |
| ------------ | ------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `id`         | A1, A2, …                                               | Sequential identifier for referencing in blocking gate output                               |
| `type`       | `architectural`                                         | An inference about design or ownership made without explicit ticket guidance                |
| `type`       | `ticket-ambiguity`                                      | A conflict or gap discovered when the AC/requirement is checked against the actual codebase |
| `blocking`   | `true`                                                  | Orchestrator gate fires; workflow pauses before Spec Writer is invoked                      |
| `blocking`   | `false`                                                 | Flows through to Spec Writer's Open Questions section                                       |
| `confidence` | `high`                                                  | Confirmed by direct code inspection or codebase evidence                                    |
| `confidence` | `medium`                                                | Inferred from indirect evidence; not directly verified                                      |
| `confidence` | `low`                                                   | Speculative; minimal codebase evidence found                                                |
| `resolution` | free text or `null`                                     | How the item was resolved via the Resolution Attempt Protocol, if it was                    |
| `evidence`   | file path / grep output / `git log` reference or `null` | The concrete evidence that produced the resolution                                          |

---

## Resolution Attempt Protocol

Before recording **any** assumption/ambiguity entry, attempt to resolve it from the codebase first. Most "open questions" in a ticket are facts sitting somewhere in the workspace — they only stay open when nobody looked.

- **Architectural questions** (which component/service owns a feature, whether a store slice exists): check Nx project `tags` in `project.json` and existing module boundaries before guessing from routing alone.
- **"Does X exist" / "is X used elsewhere" questions**: grep the codebase for the symbol/pattern rather than assuming based on the current file's context.
- **Historical-intent questions** (why a pattern was chosen, whether a workaround is still needed): check `git log`/`git blame` on the relevant file for commit messages or linked ticket references before recording as unresolved.

**Cross-service rule**: any question of the form "does anything else depend on X" or "is X used elsewhere" must be checked across **all sibling backend services and the frontend workspace** where they are locally available, not just the current one. Grep scoped to a single service only answers "does this service use it" — it does not answer the actual question being asked.

If resolved: set `resolution` to the answer and `evidence` to the concrete source (file path, grep match, or `git log` reference), and set `confidence: high`. If the protocol is attempted and nothing conclusive is found, record the entry as usual with `resolution: null` and proceed per the matrix below.

### `blocking` × `confidence` behavior matrix

| `blocking` | `confidence` | Gate behavior                                                                                      |
| ---------- | ------------ | -------------------------------------------------------------------------------------------------- |
| `false`    | `high`       | Appear in Research Summary as verified context (no warning)                                        |
| `false`    | `medium`     | Appear in Research Summary with a light caveat ("unverified — check during implementation")        |
| `false`    | `low`        | Surfaced separately as "unverified — proceed with caution"                                         |
| `true`     | `high`       | Gate fires with a direct blocker notice (no hedging; confirmed by code inspection)                 |
| `true`     | `medium`     | Gate fires with a strong warning ("high-confidence assumption but not directly verified")          |
| `true`     | `low`        | Gate fires with a strong warning, indicating low certainty ("speculative — cannot proceed safely") |

---

## Pre-Analysis Checklist (BRIEF-only, before step 2b)

For each item below, decide whether to record an assumption. If the answer is "I don't know / I'm guessing", record it.

- [ ] Which component or service owns the feature the AC describes? (routing, data-access, ui layer?)
- [ ] Does an existing NgRx store slice cover this state, or will a new one be needed?
- [ ] Will this change touch a shared library? (check BRIEF keywords: "shared", "platform", "cross-team")
- [ ] Is the backend API known, partially known, or completely unknown from the BRIEF?
- [ ] Does the ticket reference a parent Epic with an existing HLD that constrains the approach?

---

## Post-Analysis Checklist (after step 2b, codebase-visible)

For each item below, check against what was found in the code. Add a `ticket-ambiguity` assumption if the AC cannot be fulfilled as written.

- [ ] Every AC maps to an identifiable component/service in the actual codebase
- [ ] All referenced component names in the ticket exist (exact match, not approximation)
- [ ] No AC requires modifying a component marked `readonly` or from a locked/third-party lib
- [ ] Backend endpoint exists in Swagger (if `backendServicesRequired: Yes`) — or is clearly a new endpoint
- [ ] No two ACs conflict with each other given the actual data model found in the code
- [ ] Shared library consumer count is known if a shared lib is being modified (sub-step 5a / 6a run)

---

## Spec Writer Consumption

When all assumptions are **non-blocking**, the Specs Writer reads the `assumptions` frontmatter from `CONTEXT-{KEY}.md` and maps each assumption into the **Open Questions / Assumptions** section of the SPEC. Use this format:

```markdown
## Open Questions / Assumptions

| ID  | Type          | Confidence | Assumption                                                      |
| --- | ------------- | ---------- | --------------------------------------------------------------- |
| A1  | architectural | high       | Assuming ComponentX owns this feature based on existing routing |
```

Low-confidence non-blocking assumptions (`confidence: low`) should additionally include an italicized caution line:

> _Unverified — confirm during implementation before relying on this assumption._

Do **not** include blocking assumptions in the SPEC — the orchestrator gate stops the run before the Spec Writer is ever invoked when `blocking: true` entries exist.

---

## Orchestrator Gate

After RESEARCH completes, before invoking the Spec Writer, the orchestrator reads the `assumptions` block from `CONTEXT-{KEY}.md` YAML frontmatter and checks for any entry with `blocking: true`.

If any are present:

1. Set `currentStep: paused`, `pauseReason: ambiguity-gate` in state.
2. Display to user:

```
⚠️ Ambiguity Gate — Research Paused

The following blocking assumptions were identified during technical research.
These must be resolved before the Spec can be generated:

{for each blocking assumption}
[{id}] ({type} | confidence: {confidence})
  {text}
  → Resolve: {suggested action based on type}

Options:
  1. Provide clarification → orchestrator re-passes it to Tech Researcher for targeted revision
  2. Accept as-is → assumption recorded; Spec Writer proceeds with the assumption noted
  3. Abort → workflow terminated; BRIEF retained for restart
```

3. Capture user decision in `pendingDecision.assumptions` (the resolved/accepted list).
4. On resolution: re-run the specific Tech Researcher step with clarification prepended. Reset `ambiguityGateResolved` checkpoint. After re-run, re-read assumptions and re-check for remaining `blocking: true` entries.
5. On accept-as-is: convert the entry to `blocking: false` in the state record (do NOT modify the CONTEXT file), add to `completedSteps` checkpoint `ambiguityGateResolved`, and proceed to GENERATE.
6. On abort: set `currentStep: aborted`. Retain BRIEF.
