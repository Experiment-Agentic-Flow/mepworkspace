---
agent: 'Specs Workflow Orchestrator'
tools: ['agent', 'read/readFile', 'edit/createFile', 'etools/jira_get-issue', 'nx-mcp-server/*', 'execute']
description: 'Generate implementation-ready Specs from Jira tickets using the multi-agent orchestrator'
---

# Create Specs

Generate a comprehensive Specification (Spec) document from a Jira ticket using the multi-agent Specs Workflow Orchestrator.

## Command Usage

```
/create-specs <JIRA_TICKET_KEY> [flags]
```

**Examples**:

```bash
# Standard usage - creates and validates spec locally
/create-specs HON-123

# Epic with suggested child tickets
/create-specs HON-456 --create-children
```

## Workflow Overview

The orchestrator coordinates a team of specialized agents to transform a Jira ticket into a validated Spec file:

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│    Jira     │───▶│   Route &   │───▶│    Tech     │───▶│   Specs     │───▶│   Angular   │
│   Analyst   │    │   Validate  │    │  Researcher │    │   Writer    │    │  Reviewer   │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
       │                  │                  │                  │                  │
       ▼                  ▼                  ▼                  ▼                  ▼
  Requirement        Issue Type         Technical            Spec File       Reviewer Decision
    Brief              Routing           Context                              + Score
```

**Documentation**:
- Full workflow implementation: [specs-workflow-orchestrator.agent.md](../agents/specs-workflow-orchestrator.agent.md)
- State machine & validation gates: [specs-workflow-state-machine/SKILL.md](../skills/specs-workflow-state-machine/SKILL.md)

## Flags & Options

| Flag | Description | Default |
|------|-------------|---------|
| `--create-children` | (Epics only) Include machine-readable child ticket suggestions | `false` |

## Output Files & Routing

The workflow produces three artifact files (BRIEF, CONTEXT, SPEC) in `docs/specs/{JIRA_KEY}/`. Routing and filename mapping are canonical in:

- [specs-workflow-routing/SKILL.md](../skills/specs-workflow-routing/SKILL.md)

Use this file for issue-type mapping and artifact naming instead of duplicating tables in prompt text.

## Expected Output

On successful completion, the orchestrator produces a summary with ticket info, spec filename, reviewer decision bucket, quality score, complexity, and risk level. See [specs-workflow-orchestrator.agent.md](../agents/specs-workflow-orchestrator.agent.md) for the full output format.

## Error Handling

The orchestrator handles errors at each step:

- **Jira errors**: Verify ticket key and MCP server configuration
- **Routing errors**: Ensure Jira ticket has valid issue type
- **Backend validation errors**: Verify dev environment services are accessible
- **Backend validation override**: If you choose to continue, the spec is generated with a clear “backend validation skipped” warning and manual API review required
- **File creation errors**: Check write permissions

See [specs-error-handling/SKILL.md](../skills/specs-error-handling/SKILL.md) for detailed error patterns.

Quality scoring (qualityScore, qualityBucket thresholds, Spec review output format) is canonical in:

- [specs-quality-review/SKILL.md](../skills/specs-quality-review/SKILL.md)

Backend and Technical Context validation gate policy is canonical in:

- [specs-validation/SKILL.md](../skills/specs-validation/SKILL.md)

## Workspace Policy References

- [nx-patterns/SKILL.md](../skills/nx-patterns/SKILL.md) — Nx layering and naming conventions
- [security.instructions.md](../instructions/security.instructions.md) — Security checklist
- [specs-workflow-orchestrator.agent.md](../agents/specs-workflow-orchestrator.agent.md) — Orchestrator implementation, state schema, and agent contracts

## Agent References

| Agent | Purpose |
|-------|---------|
| [jira-analyst](../agents/jira-analyst.agent.md) | Extract requirements from Jira |
| [tech-researcher](../agents/tech-researcher.agent.md) | Polymorphic: Technical planning for Story/Task/Bug/Epic/Spike |
| [specs-writer](../agents/specs-writer.agent.md) | Polymorphic: Generate Spec for Story/Task/Bug/Epic/Spike |
| [angular-reviewer](../agents/angular-reviewer.agent.md) | Quality validation |
