---
name: specs-workflow-state-machine
description: Control-flow state machine and transition view for the Specs workflow.
---

# Specs Workflow State Machine

This skill visualizes workflow control flow only.
Canonical rule sources:

- Routing and artifact naming: `.github/skills/specs-workflow-routing/SKILL.md`
- Validation/scoring policy: `.github/skills/specs-validation/SKILL.md`
- Error taxonomy and templates: `.github/skills/specs-error-handling/SKILL.md`
- Step orchestration and guards: `.github/agents/specs-workflow-orchestrator.agent.md`

## Full Control-Flow View

```mermaid
stateDiagram-v2
    [*] --> INIT: User invokes with Jira key
    INIT --> ANALYZE

    state ANALYZE {
        [*] --> InvokeJiraAnalyst
        InvokeJiraAnalyst --> ReceiveBrief
        ReceiveBrief --> ValidateBrief
        ValidateBrief --> [*]
        ValidateBrief --> ERROR_ANALYZE
    }

    ANALYZE --> ROUTE
    ROUTE --> RESEARCH

    state RESEARCH {
        [*] --> InvokeTechResearcher
        InvokeTechResearcher --> ReceiveContext
        ReceiveContext --> ApplyValidationGates
        ApplyValidationGates --> CheckBackendDecision
        CheckBackendDecision --> CheckAmbiguityGate: backend resolved
        CheckBackendDecision --> TERMINATE: User stop
        CheckAmbiguityGate --> CheckReviewContext: no blocking assumptions
        CheckAmbiguityGate --> PAUSED_AMBIGUITY: blocking assumptions
        PAUSED_AMBIGUITY --> CheckAmbiguityGate: resolved / accepted
        PAUSED_AMBIGUITY --> aborted: abort
        CheckReviewContext --> [*]: gate skipped or approved
        CheckReviewContext --> PAUSED_REVIEW: feedback provided
        PAUSED_REVIEW --> CheckReviewContext: after revision
    }

    RESEARCH --> GENERATE: Context accepted
    RESEARCH --> ERROR_RESEARCH: Validation reject

    state GENERATE {
        [*] --> InvokeSpecsWriter
        InvokeSpecsWriter --> ReceiveSpec
        ReceiveSpec --> VerifySpecFile
        VerifySpecFile --> [*]
        VerifySpecFile --> ERROR_GENERATE
    }

    GENERATE --> VALIDATE

    state VALIDATE {
        [*] --> InvokeReviewer
        InvokeReviewer --> ReceiveReviewerDecision
        ReceiveReviewerDecision --> DecideTransition

        state DecideTransition {
            [*] --> CheckBucket
            CheckBucket --> Proceed: qualityBucket=proceed
            CheckBucket --> Iterate: qualityBucket=iterate
            CheckBucket --> Abort: qualityBucket=abort
        }

        DecideTransition --> [*]
    }

    VALIDATE --> COMPLETE: proceed
    VALIDATE --> GENERATE: iterate (iterationCount < 2)
    VALIDATE --> COMPLETE: iterate (iterationCount >= 2, warn)
    VALIDATE --> ERROR_VALIDATE: abort

    ERROR_ANALYZE --> terminated
    ERROR_RESEARCH --> terminated
    ERROR_GENERATE --> terminated
    ERROR_VALIDATE --> terminated

    COMPLETE --> [*]: Success
    terminated --> [*]: Terminated
    aborted --> [*]: Aborted
```

## Notes

- Numeric scoring thresholds are intentionally not defined in this skill.
- Agent IO contracts are intentionally not defined in this skill.
- If control flow conflicts with canonical sources, canonical sources win.
- `ERROR_*` nodes map to `currentStep: error` with `errorType` from `.github/skills/specs-error-handling/SKILL.md`. See that skill for the error-code→errorType mapping table.
- `TERMINATE` maps to `currentStep: terminated` (user-requested stop, e.g. backend validation decision = stop).
- `PAUSED_AMBIGUITY` and `PAUSED_REVIEW` both map to `currentStep: paused` with their respective `pauseReason` values.

---

## Session Resume

### State Files

Each orchestrator writes its own state file to prevent collision when both run against the same Jira key:

- Specs orchestrator: `docs/specs/{KEY}/specs-workflow-state.yml`
- Implementation orchestrator: `docs/specs/{KEY}/implementation-workflow-state.yml`

State is written at every step transition. On completion, the state file is archived to `docs/specs/{KEY}/archive/{filename}-{timestamp}.yml`. BRIEF, CONTEXT, SPEC, and `audit.log` are never moved — commands such as `/accept-spec`, `/reject-spec`, `/start-implementation` resolve these paths from their canonical locations.

### Resume Decision Table

At orchestrator startup, check for an existing state file before running Step 2 (Initialize).

| Interrupted at step | Checkpoint reached                                        | Resume action                                                     |
| ------------------- | --------------------------------------------------------- | ----------------------------------------------------------------- |
| ANALYZE / ROUTE     | BRIEF present                                             | Skip Jira Analyst; proceed to Step 4 (Route Validation)           |
| ANALYZE / ROUTE     | BRIEF absent                                              | Re-run from Step 2 (Initialize)                                   |
| RESEARCH            | none / `contextWritten` incomplete                        | Re-run RESEARCH from start                                        |
| RESEARCH            | `contextWritten` complete, further checkpoints incomplete | Resume from first incomplete checkpoint                           |
| RESEARCH            | all checkpoints complete                                  | Proceed directly to GENERATE                                      |
| GENERATE            | SPEC draft present                                        | Offer: skip to REVIEW or re-run GENERATE                          |
| GENERATE            | SPEC draft absent                                         | Re-run GENERATE                                                   |
| VALIDATE            | SPEC present                                              | Re-run Spec Reviewer only                                         |
| VALIDATE            | SPEC absent                                               | Re-run GENERATE then VALIDATE                                     |
| PAUSED              | `pauseReason` set                                         | Re-display the pending decision UI from `pendingDecision` payload |

**Terminal states** (`complete`, `error`, `terminated`, `aborted`): do not offer resume. Display run history and offer "Start fresh?". On "Start fresh?" after `aborted` or `error`: keep `BRIEF-{KEY}.md` in place (still valid input), delete any stale CONTEXT or SPEC draft created by the interrupted run.

### Checkpoint Invalidation Rule

Checkpoints are bound to `contextVersion` (the last-modified timestamp of `CONTEXT-{KEY}.md`). On resume, compare the stored `contextVersion` against the current file modification time:

- If they match: checkpoints are valid; resume from the first incomplete checkpoint.
- If they differ (CONTEXT was rewritten by a fresh research run or localised revision): treat `researchCheckpoints` as `[]` and resume from `contextWritten`.

When the orchestrator triggers a **full research refresh** (E gate — scope/backend/shared-lib change): reset `researchCheckpoints: []` before invoking the Tech Researcher.
When the orchestrator triggers a **localised revision** (E gate — section-only update): reset checkpoints at and after the revised stage only.

---

## State Schema Definition

The complete YAML schema for workflow state objects maintained by the orchestrator during a run. Enforcement rules (required fields per step, blocking conditions) live in `.github/agents/specs-workflow-orchestrator.agent.md`.

### Full State Schema

```yaml
---
# Workflow Metadata
# workflowId format: wf-{JIRA_KEY}-{YYYYMMDDTHHmmssZ}  e.g. wf-HC-1234-20260617T103400Z
# This format is canonical — used by audit.log entries and METRICS.md rows to trace a run end-to-end.
workflowId: wf-{JIRA_KEY}-{YYYYMMDDTHHmmssZ}
workflowType: specs-generation
currentStep: analyze | route | research | generate | validate | complete | error | terminated | aborted | paused
# Resumable states: analyze | route | research | generate | validate | paused
# Terminal states (not resumable): complete | error | terminated | aborted
# Note: 'terminated' is an existing state written on user-initiated stops at the backend validation gate.
# It is treated identically to 'aborted' in all resume logic. Future cleanup option: rename 'terminated' → 'aborted' throughout.
previousStep: { completed-step-name | null }
startedAt: { ISO-8601-timestamp }
updatedAt: { ISO-8601-timestamp }

# Ticket Context
ticket:
  key: { JIRA_KEY }
  issueType: Epic | Story | Task | Spike | Bug | Regression Bug
  summary: { ticket-summary }
  priority: { priority-level }

# Routing Decisions
routing:
  isEpic: true | false
  isSpike: true | false
  techResearcherAgent: Tech Researcher (Story) | Tech Researcher (Epic) | Tech Researcher (Spike)
  specsWriterAgent: Specs Writer (Story) | Specs Writer (Epic) | Specs Writer (Spike)
  specFilename: SPEC-{KEY}.md | SPEC-{KEY}-Epic.md | SPEC-{KEY}-Spike.md

# Artifacts (populated as workflow progresses)
artifacts:
  requirementBrief: present | pending | failed
  technicalContext: present | pending | failed
  specFile: present | pending | failed

# Validation State
validation:
  # Backend Validation (from RESEARCH step)
  backendServicesRequired: true | false | pending
  backendValidationPassed: true | false | pending
  backendValidationOverride: true | false | pending
  backendValidationDecision: continue | stop | pending
  backendValidationNotes: { string | null }

  # Tiered Quality Gates (from RESEARCH step)
  qualityGates: PASSED | PASSED_WITH_WARNINGS | REJECTED | null
  criticalGatesPassed: { 0-5 | null } # Count of critical gates that passed (Technical Context gates, RESEARCH step)
  importantGatesPassed: { 0-5 | null } # Count of important gates that passed (Technical Context gates, RESEARCH step)
  optionalGatesPassed: { 0-6 | null } # Count of optional gates that passed (Technical Context gates, RESEARCH step)
  failedCriticalGates: [list-of-gate-names | null] # Which critical gates failed
  failedImportantGates: [list-of-gate-names | null] # Which important gates failed
  warnings: [list-of-quality-warnings | null] # Quality warnings if PASSED_WITH_WARNINGS

  # Spec Quality (from VALIDATE step)
  qualityScore: { 0-100 | null } # Overall spec quality
  qualityBucket: proceed | iterate | abort | null # Reviewer decision
  iterationCount: { 0-2 | null } # Number of iterate cycles used (max 2)
  gatesPassed: [list-of-passed-gates | null] # Passed spec validation gates
  gatesFailed: [list-of-failed-gates | null] # Failed spec validation gates

# Error State
errors:
  hasErrors: true | false
  errorType: null | hard-stop | recoverable | validation-failure
  errorMessage: { message | null }
  remediationSteps: [list-of-steps | null]

# Session Continuity (populated for resume support)
resumable: true | false
interruptedAt: { ISO-8601 | null }
completedSteps: [] # e.g. [analyze, route, research]
options:
  reviewContext: false # mirrors --review-context flag; persisted so it survives interruption

# RESEARCH checkpoint tracking (bound to contextVersion to prevent stale resume)
# Checkpoints in order: contextWritten → researchValidationComplete → backendGateResolved → ambiguityGateResolved → reviewContextGateResolved
# reviewContextGateResolved only applies when options.reviewContext: true
researchCheckpoints: [] # list of completed checkpoint names
contextVersion: null # last-modified timestamp of CONTEXT-{KEY}.md; checkpoints are invalidated if this changes

# Active pause state (set when currentStep: paused)
pauseReason: null # backend-validation-approval | ambiguity-gate | review-context-approval
pendingDecision: null
# pendingDecision shape per pauseReason:
#   backend-validation-approval:   { validationFailureSummary, affectedServices, notes }
#   ambiguity-gate:                { assumptions: [{id, type, blocking, confidence, text}] }
#   review-context-approval:       { summary: [string], lastContextPath: string }
---
```

### State Transition Examples

#### Initial State (Created by Orchestrator)

```yaml
workflowId: specs-HON-123-20260130T120000
workflowType: specs-generation
currentStep: analyze
previousStep: null
ticket:
  key: HON-123
  issueType: pending
  summary: pending
  priority: pending
routing:
  isEpic: pending
  isSpike: pending
  techResearcherAgent: pending
  specsWriterAgent: pending
  specFilename: pending
artifacts:
  requirementBrief: pending
  technicalContext: pending
  specFile: pending
validation:
  backendServicesRequired: pending
  backendValidationPassed: pending
  backendValidationOverride: false # Boolean gate — defaults false; set true only when user chooses 'continue' after a backend validation failure
  backendValidationDecision: pending # Workflow signal — pending until user responds; becomes 'continue' or 'stop'
  backendValidationNotes: null
  qualityGates: null
  criticalGatesPassed: null
  importantGatesPassed: null
  optionalGatesPassed: null
  failedCriticalGates: null
  failedImportantGates: null
  warnings: null
  qualityScore: null
  qualityBucket: null
  iterationCount: 0
  gatesPassed: []
  gatesFailed: []
errors:
  hasErrors: false
  errorType: null
  errorMessage: null
  remediationSteps: null
```

#### After Jira Analysis (ANALYZE → ROUTE)

Story family route (Story, Task, Bug, Regression Bug all map to this pair):

```yaml
currentStep: route
previousStep: analyze
ticket:
  key: HON-123
  issueType: Story
  summary: 'Add export functionality to reports'
  priority: High
routing:
  isEpic: false
  isSpike: false
  techResearcherAgent: Tech Researcher (Story)
  specsWriterAgent: Specs Writer (Story)
  specFilename: SPEC-HON-123.md
artifacts:
  requirementBrief: present
```

Epic route:

```yaml
currentStep: route
previousStep: analyze
ticket:
  key: HON-456
  issueType: Epic
  summary: 'Modernize estimate export pipeline'
  priority: High
routing:
  isEpic: true
  isSpike: false
  techResearcherAgent: Tech Researcher (Epic)
  specsWriterAgent: Specs Writer (Epic)
  specFilename: SPEC-HON-456-Epic.md
artifacts:
  requirementBrief: present
```

Spike route:

```yaml
currentStep: route
previousStep: analyze
ticket:
  key: HON-789
  issueType: Spike
  summary: 'Evaluate export performance alternatives'
  priority: Medium
routing:
  isEpic: false
  isSpike: true
  techResearcherAgent: Tech Researcher (Spike)
  specsWriterAgent: Specs Writer (Spike)
  specFilename: SPEC-HON-789-Spike.md
artifacts:
  requirementBrief: present
```

Canonical routing values are derived from `.github/skills/specs-workflow-routing/SKILL.md`; do not hardcode alternate identifiers.

#### After Technical Research — Passing Quality Gates (RESEARCH → GENERATE)

```yaml
currentStep: generate
previousStep: research
artifacts:
  requirementBrief: present
  technicalContext: present
validation:
  backendServicesRequired: true
  backendValidationPassed: true
  qualityGates: PASSED
  criticalGatesPassed: 5
  importantGatesPassed: 5
  optionalGatesPassed: 6
  failedCriticalGates: []
  failedImportantGates: []
  warnings: null
```

#### After Technical Research — Important Gates Failed (RESEARCH → GENERATE with warnings)

```yaml
currentStep: generate
previousStep: research
artifacts:
  requirementBrief: present
  technicalContext: present
validation:
  backendServicesRequired: true
  backendValidationPassed: true
  qualityGates: PASSED_WITH_WARNINGS
  criticalGatesPassed: 5
  importantGatesPassed: 3 # Only 3 of 5 important gates passed (Technical Context gates, RESEARCH step)
  optionalGatesPassed: 2
  failedCriticalGates: []
  failedImportantGates:
    - 'Backend service dependencies incomplete'
    - 'Missing before/after code snippets for 1 change'
  warnings:
    - '⚠️ QUALITY WARNING: Only 3 of 5 important validation gates passed (Technical Context gates, RESEARCH step)'
    - 'Backend service dependencies section lacks detail'
    - 'Code snippets are incomplete for some file modifications'
  qualityScore: null
```

#### After Technical Research — Critical Gates Failed (RESEARCH → GENERATE BLOCKED)

```yaml
currentStep: research # Stays at research, blocked from generating
previousStep: research
artifacts:
  requirementBrief: present
  technicalContext: present # Present but rejected
validation:
  qualityGates: REJECTED
  criticalGatesPassed: 2 # Only 2 of 5 critical gates passed (Technical Context gates, RESEARCH step)
  importantGatesPassed: 3
  failedCriticalGates:
    - 'File path paths missing concrete examples (uses {placeholder})'
    - 'Backend services required declaration missing or ambiguous'
  failedImportantGates:
    - 'Code snippets incomplete'
  warnings: []
errors:
  hasErrors: true
  errorType: validation-failure
  errorMessage: '❌ CRITICAL VALIDATION FAILURE: 2 critical quality gates failed. Technical Context must be revised before proceeding to Spec generation.'
  remediationSteps:
    - '1. Add concrete file paths with specific module references (e.g., libs/hcui/estimate/feature/src/lib/estimate-list.component.ts)'
    - '2. Include explicit Backend services required: Yes or No declaration at top of document'
    - '3. Re-run Tech Researcher agent to produce revised Technical Context'
```

#### Final State (COMPLETE)

```yaml
currentStep: complete
previousStep: validate
artifacts:
  requirementBrief: present
  technicalContext: present
  specFile: present
validation:
  backendServicesRequired: true
  backendValidationPassed: true
  backendValidationOverride: false
  backendValidationDecision: continue
  backendValidationNotes: null
  qualityGates: PASSED
  criticalGatesPassed: 5
  importantGatesPassed: 5
  optionalGatesPassed: 6
  failedCriticalGates: []
  failedImportantGates: []
  warnings: null
  qualityScore: 85
  gatesPassed: [swagger-validation, architecture-check, security-scan]
  gatesFailed: []
errors:
  hasErrors: false
```
