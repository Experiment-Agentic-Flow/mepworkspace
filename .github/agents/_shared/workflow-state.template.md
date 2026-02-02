---
name: Workflow State Template
description: Generic patterns for passing state between agents in orchestrated workflows
---

# Workflow State Patterns

This document defines **generic patterns** for passing state between agents in multi-step workflows. Individual workflows should define their own specific schemas following these patterns.

## Design Principles

1. **YAML Frontmatter**: State SHOULD be passed as YAML frontmatter embedded in output documents
2. **Explicit Transitions**: Each step updates state explicitly
3. **Error Awareness**: All state objects include standardized error fields
4. **Validation Ready**: State structure enables validation at each step

## Core State Structure

Every workflow state object SHOULD include these **standard sections**:

```yaml
---
# ═══════════════════════════════════════════════════════════════
# STANDARD SECTIONS (required for all workflows)
# ═══════════════════════════════════════════════════════════════

# 1. Workflow Metadata
workflowId: {workflow-type}-{identifier}-{timestamp}
workflowType: {workflow-type-name}           # e.g., specs-generation, pr-review, migration
currentStep: {current-step-name}
previousStep: {previous-step-name | null}
startedAt: {ISO-8601-timestamp}
updatedAt: {ISO-8601-timestamp}

# 2. Error State (universal format)
errors:
  hasErrors: true | false
  errorType: null | hard-stop | recoverable | validation-failure
  errorMessage: {message | null}
  remediationSteps: [{list-of-steps} | null]

# ═══════════════════════════════════════════════════════════════
# WORKFLOW-SPECIFIC SECTIONS (defined by each workflow)
# ═══════════════════════════════════════════════════════════════

# 3. Context (workflow-specific input context)
# Example: ticket info, PR metadata, migration source, etc.
context:
  {workflow-specific-fields}

# 4. Routing (workflow-specific agent routing decisions)
routing:
  {workflow-specific-routing-fields}

# 5. Artifacts (workflow-specific outputs)
artifacts:
  {artifact-name}: {present | pending | failed}

# 6. Validation (workflow-specific quality gates)
validation:
  {workflow-specific-validation-fields}
---
```

## Standard Error States

All workflows MUST use these error type classifications:

| Error Type | Description | Behavior |
| ------------ | ------------- | ---------- |
| `hard-stop` | Unrecoverable error, workflow cannot continue | Abort immediately, report remediation |
| `recoverable` | Error occurred but fallback exists | Log warning, continue with fallback |
| `validation-failure` | Output failed quality gate | Return to previous step, allow retry |

### Error State Example

```yaml
errors:
  hasErrors: true
  errorType: hard-stop
  errorMessage: "Required input unavailable"
  remediationSteps:
    - "Verify input source is accessible"
    - "Check authentication credentials"
    - "Retry after resolving access issues"
```

## State Transition Patterns

### Pattern: Linear Progression

``` text
INIT → STEP_A → STEP_B → STEP_C → COMPLETE
```

Each step updates `currentStep` and `previousStep`:

```yaml
# After STEP_A completes
currentStep: step_b
previousStep: step_a
artifacts:
  stepAOutput: present
```

### Pattern: Conditional Routing

``` text
INIT → ANALYZE → ROUTE ─┬→ VARIANT_A → ...
                        ├→ VARIANT_B → ...
                        └→ VARIANT_C → ...
```

Routing step populates routing decisions:

```yaml
routing:
  selectedVariant: variant_a
  variantReason: "Input type matches variant A criteria"
```

### Pattern: Validation Gate

``` text
... → GENERATE → VALIDATE ─┬→ COMPLETE (pass)
                           └→ ITERATE → GENERATE (fail, retry)
```

Validation step populates quality metrics:

```yaml
validation:
  score: 85
  bucket: proceed | iterate | abort
  gatesPassed: [gate_1, gate_2]
  gatesFailed: []
  iterationCount: 0
  maxIterations: 2
```

## Usage Patterns

### Embedding State in Agent Outputs

Agents SHOULD embed current state at the top of output documents:

```markdown
---
# Workflow State
workflowId: {workflow-type}-{id}-{timestamp}
currentStep: {step}
# ... workflow-specific fields ...
---

# Agent Output Document

## Content
[Document content follows...]
```

### Passing State Between Agents

When invoking subagents, include relevant state:

```typescript
const result = await runSubagent({
  description: "{Step Description}",
  prompt: `
    ## Workflow State
    ${JSON.stringify(workflowState, null, 2)}
    
    ## Previous Output
    ${previousAgentOutput}
    
    Execute {step} according to {agent}.agent.md guidelines.
  `
});
```

### State Validation Rules

Each workflow defines required fields per step:

```markdown
| Step | Required Fields |
|------|-----------------|
| `init` | `workflowId`, `context.*` |
| `step_a` | `artifacts.inputArtifact` |
| `step_b` | `artifacts.stepAOutput`, `validation.*` |
| `complete` | `validation.score`, `artifacts.*` |
```

If required fields are missing, agents MUST:

1. Report the missing fields
2. Attempt to derive them if possible
3. Return to previous step if derivation fails
4. Document the gap in `errors` section

## Orchestrator Integration

The orchestrator agent maintains the canonical state and:

1. **Initializes** state at workflow start
2. **Updates** state after each agent completes
3. **Validates** state transitions are legal
4. **Routes** to appropriate next agent based on state
5. **Handles** error recovery and iteration
6. **Reports** final state to user

## Creating Workflow-Specific Schemas

When creating a new workflow, define:

1. **Context section**: What input data does the workflow need?
2. **Routing section**: What decisions determine agent selection?
3. **Artifacts section**: What outputs does each step produce?
4. **Validation section**: What quality gates must pass?
5. **Step validation table**: What fields are required at each step?

See workflow-specific orchestrator files for complete schema examples:

- `specs-workflow-orchestrator.agent.md` - Specs generation workflow schema
