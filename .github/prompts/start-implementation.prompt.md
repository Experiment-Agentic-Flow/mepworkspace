---
agent: 'Implementation Workflow Orchestrator'
tools: ['agent', 'read/readFile', 'edit/createFile', 'edit/editFiles', 'search/textSearch', 'search/fileSearch', 'execute', 'nx-mcp-server/*']
description: 'Implement the solution defined in a validated Spec document, with pre-flight quality check, local review, spec accuracy signal, and guided commit.'
---

# Start Implementation

Implement the solution defined in the attached Spec document using the **Implementation Workflow Orchestrator**.

## Command Usage

Attach the spec file to this conversation or provide the Jira key:

```
/start-implementation
/start-implementation HON-123
```

When a Jira key is provided, the orchestrator auto-resolves the spec path as `docs/specs/{JIRA_KEY}/SPEC-{JIRA_KEY}*.md` — no manual attachment needed.

The spec file must be located at `docs/specs/{JIRA_KEY}/SPEC-{JIRA_KEY}[.md|-Epic.md|-Spike.md]`.

## Workflow Overview

The orchestrator runs a structured PREFLIGHT → IMPLEMENT → REVIEW → COMMIT pipeline:

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  PREFLIGHT  │───▶│  IMPLEMENT  │───▶│   REVIEW    │───▶│   COMMIT    │
│             │    │             │    │             │    │             │
│ Spec quality│    │ Code + tests│    │ Angular     │    │ Git Operator│
│ check +     │    │ 100%        │    │ Reviewer    │    │ + spec      │
│ git baseline│    │ coverage    │    │ (local)     │    │ accuracy    │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
```

**Documentation**: [implementation-workflow-orchestrator.agent.md](../agents/implementation-workflow-orchestrator.agent.md)

---

## Implementation Rules

The orchestrator's IMPLEMENT step is governed by the canonical rules in:

- [implementation-rules/SKILL.md](../skills/implementation-rules/SKILL.md) — Pre-implementation validation, controlled implementation, definition of done

This skill is the single source of truth. Any change to implementation behavior must be made there first.

---

## Workspace Policy References

- [implementation-rules/SKILL.md](../skills/implementation-rules/SKILL.md) — Canonical implementation rules (single source of truth)
- [implementation-workflow-orchestrator.agent.md](../agents/implementation-workflow-orchestrator.agent.md) — Orchestrator implementation, state schema, and agent contracts
- [testing.instructions.md](../instructions/testing.instructions.md) — Test conventions and 100% coverage mandate
- [nx-patterns/SKILL.md](../skills/nx-patterns/SKILL.md) — Nx layering and naming conventions
- [security.instructions.md](../instructions/security.instructions.md) — Security rules
- [specs-error-handling/SKILL.md](../skills/specs-error-handling/SKILL.md) — Error taxonomy
