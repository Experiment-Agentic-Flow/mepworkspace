---
name: Agent Contracts Template
description: Generic patterns for defining input/output contracts between agents in orchestrated workflows
---

# Agent Contract Patterns

This document defines **generic patterns** for creating input/output contracts between agents in multi-step workflows. Individual workflows should define their own specific contracts following these patterns.

## Contract Principles

1. **Explicit Inputs**: Every agent declares what it needs
2. **Structured Outputs**: Every agent produces predictable output
3. **State Awareness**: Agents receive and update workflow state
4. **Error Signaling**: Failures are reported in a standard format

## Contract Structure

Every agent contract SHOULD include these sections:

### Input Schema Pattern

\`\`\`typescript
interface AgentInput {
  // REQUIRED fields: Data the agent cannot function without
  requiredInput: Type;                // REQUIRED: Description
  
  // OPTIONAL fields: Data that enhances processing
  optionalInput?: Type;               // OPTIONAL: Description
  
  // State field: Current workflow state for context
  workflowState?: WorkflowState;      // Workflow context
}
\`\`\`

### Output Schema Pattern

\`\`\`typescript
interface AgentOutput {
  // Primary output: The main artifact produced
  primaryArtifact: Type;              // REQUIRED: Main output
  
  // Metadata: Information about the output
  metadata: {
    field: Type;                      // Describe what this captures
  };
  
  // Quality indicators: Metrics for validation
  qualityIndicators: {
    metric: Type;                     // Describe what this measures
  };
  
  // Error state: Present only on failure
  error?: AgentError;                 // Standard error format
}
\`\`\`

## Error Contract (Universal)

All agents MUST use this error format when reporting failures:

\`\`\`typescript
interface AgentError {
  type: 'hard-stop' | 'recoverable' | 'validation-failure';
  code: string;                       // Error code (e.g., "INPUT_MISSING")
  message: string;                    // Human-readable message
  step: string;                       // Which workflow step
  remediationSteps: string[];         // How to fix
  canRetry: boolean;                  // Whether retry might help
  partialOutput?: any;                // Any partial results
}
\`\`\`

### Error Output Format

\`\`\`markdown
## ⚠️ Workflow Error

**Step**: {step-name}
**Error Code**: {code}
**Type**: {hard-stop | recoverable | validation-failure}

### Issue
{Human-readable error message}

### Required Actions
1. {First remediation step}
2. {Second remediation step}
3. {Third remediation step}

**Can Retry**: {Yes | No}
**Partial Output Available**: {Yes | No}
\`\`\`

## Contract Documentation Pattern

When documenting a specific agent contract, use this structure:

\`\`\`\`markdown
## {Agent Name} Contract

### Input Schema

\`\`\`typescript
interface {AgentName}Input {
  field: Type;  // REQUIRED/OPTIONAL: Description
}
\`\`\`

### Output Schema

\`\`\`typescript
interface {AgentName}Output {
  field: Type;  // REQUIRED/OPTIONAL: Description
}
\`\`\`

### Output Format

\`\`\`markdown
# {Output Document Title}

## Section 1
[Content pattern]

## Section 2
[Content pattern]
\`\`\`
\`\`\`\`

## Contract Validation

Orchestrators MUST validate agent outputs against contracts:

1. **Required fields present**: All REQUIRED fields must be populated
2. **Type correctness**: Values match expected types
3. **State consistency**: Output state aligns with input state
4. **Error handling**: Errors follow standard format

On contract violation, orchestrator logs the violation and attempts recovery or aborts with clear message.

## Example: Generic Analysis Agent Contract

\`\`\`typescript
// Input
interface AnalysisAgentInput {
  sourceIdentifier: string;           // REQUIRED: ID of item to analyze
  analysisScope?: string[];           // OPTIONAL: Specific areas to focus on
  workflowState?: WorkflowState;      // Workflow context
}

// Output
interface AnalysisAgentOutput {
  // Primary output
  analysisReport: string;             // REQUIRED: Markdown analysis document
  
  // Metadata
  sourceType: string;                 // REQUIRED: Type of source analyzed
  analyzedAt: string;                 // REQUIRED: ISO timestamp
  
  // Quality indicators
  completenessScore: number;          // 0-100 completeness rating
  openQuestionsCount: number;         // Number of unresolved items
  
  // Error state
  error?: AgentError;
}
\`\`\`

## Creating Workflow-Specific Contracts

When defining contracts for a new workflow:

1. **Identify all agents** in the workflow
2. **Map data flow** between agents (what does each agent need from predecessors?)
3. **Define input schemas** with REQUIRED vs OPTIONAL annotations
4. **Define output schemas** with primary artifacts and metadata
5. **Document output formats** showing expected markdown structure
6. **Use universal error contract** for all agents

See workflow-specific orchestrator files for complete contract examples:

- \`specs-workflow-orchestrator.agent.md\` - Specs generation workflow contracts
