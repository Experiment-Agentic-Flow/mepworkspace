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
        CheckBackendDecision --> [*]: Decision resolved
        CheckBackendDecision --> TERMINATE: User stop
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
```

## Notes

- Numeric scoring thresholds are intentionally not defined in this skill.
- Agent IO contracts are intentionally not defined in this skill.
- If control flow conflicts with canonical sources, canonical sources win.
- `ERROR_*` nodes map to `currentStep: error` with `errorType` from `.github/skills/specs-error-handling/SKILL.md`. See that skill for the error-code→errorType mapping table.
- `TERMINATE` maps to `currentStep: terminated` (user-requested stop, e.g. backend validation decision = stop).

---

## State Schema Definition

The complete YAML schema for workflow state objects maintained by the orchestrator during a run. Enforcement rules (required fields per step, blocking conditions) live in `.github/agents/specs-workflow-orchestrator.agent.md`.

### Full State Schema

```yaml
---
# Workflow Metadata
workflowId: specs-{JIRA_KEY}-{timestamp}
workflowType: specs-generation
currentStep: analyze | route | research | generate | validate | complete | error | terminated
previousStep: {completed-step-name | null}
startedAt: {ISO-8601-timestamp}
updatedAt: {ISO-8601-timestamp}

# Ticket Context
ticket:
  key: {JIRA_KEY}
  issueType: Epic | Story | Task | Spike | Bug | Regression Bug
  summary: {ticket-summary}
  priority: {priority-level}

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
  backendValidationNotes: {string | null}

  # Tiered Quality Gates (from RESEARCH step)
  qualityGates: PASSED | PASSED_WITH_WARNINGS | REJECTED | null
  criticalGatesPassed: {0-5 | null}  # Count of critical gates that passed (Technical Context gates, RESEARCH step)
  importantGatesPassed: {0-5 | null}  # Count of important gates that passed (Technical Context gates, RESEARCH step)
  optionalGatesPassed: {0-6 | null}  # Count of optional gates that passed (Technical Context gates, RESEARCH step)
  failedCriticalGates: [list-of-gate-names | null]  # Which critical gates failed
  failedImportantGates: [list-of-gate-names | null]  # Which important gates failed
  warnings: [list-of-quality-warnings | null]  # Quality warnings if PASSED_WITH_WARNINGS

  # Spec Quality (from VALIDATE step)
  qualityScore: {0-100 | null}  # Overall spec quality
  qualityBucket: proceed | iterate | abort | null  # Reviewer decision
  iterationCount: {0-2 | null}  # Number of iterate cycles used (max 2)
  gatesPassed: [list-of-passed-gates | null]  # Passed spec validation gates
  gatesFailed: [list-of-failed-gates | null]  # Failed spec validation gates

# Error State
errors:
  hasErrors: true | false
  errorType: null | hard-stop | recoverable | validation-failure
  errorMessage: {message | null}
  remediationSteps: [list-of-steps | null]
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
  backendValidationOverride: false  # Boolean gate — defaults false; set true only when user chooses 'continue' after a backend validation failure
  backendValidationDecision: pending  # Workflow signal — pending until user responds; becomes 'continue' or 'stop'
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
  summary: "Add export functionality to reports"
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
  summary: "Modernize estimate export pipeline"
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
  summary: "Evaluate export performance alternatives"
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
  importantGatesPassed: 3  # Only 3 of 5 important gates passed (Technical Context gates, RESEARCH step)
  optionalGatesPassed: 2
  failedCriticalGates: []
  failedImportantGates:
    - "Backend service dependencies incomplete"
    - "Missing before/after code snippets for 1 change"
  warnings:
    - "⚠️ QUALITY WARNING: Only 3 of 5 important validation gates passed (Technical Context gates, RESEARCH step)"
    - "Backend service dependencies section lacks detail"
    - "Code snippets are incomplete for some file modifications"
  qualityScore: null
```

#### After Technical Research — Critical Gates Failed (RESEARCH → GENERATE BLOCKED)

```yaml
currentStep: research  # Stays at research, blocked from generating
previousStep: research
artifacts:
  requirementBrief: present
  technicalContext: present  # Present but rejected
validation:
  qualityGates: REJECTED
  criticalGatesPassed: 2  # Only 2 of 5 critical gates passed (Technical Context gates, RESEARCH step)
  importantGatesPassed: 3
  failedCriticalGates:
    - "File path paths missing concrete examples (uses {placeholder})"
    - "Backend services required declaration missing or ambiguous"
  failedImportantGates:
    - "Code snippets incomplete"
  warnings: []
errors:
  hasErrors: true
  errorType: validation-failure
  errorMessage: "❌ CRITICAL VALIDATION FAILURE: 2 critical quality gates failed. Technical Context must be revised before proceeding to Spec generation."
  remediationSteps:
    - "1. Add concrete file paths with specific module references (e.g., libs/hcui/estimate/feature/src/lib/estimate-list.component.ts)"
    - "2. Include explicit Backend services required: Yes or No declaration at top of document"
    - "3. Re-run Tech Researcher agent to produce revised Technical Context"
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
