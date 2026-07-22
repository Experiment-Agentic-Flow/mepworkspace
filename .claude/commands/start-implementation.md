---
description: >
  Implement the solution defined in a validated Spec document. Runs a structured
  PREFLIGHT → IMPLEMENT → REVIEW → COMMIT pipeline via the Implementation Workflow
  Orchestrator. Attach the spec file or provide the Jira key for auto-discovery.
argument-hint: '[JIRA_KEY]'
arguments: [key]
allowed-tools: >
  Read Edit Write
  Bash(npx nx *) Bash(git *) Bash(find . *) Bash(grep *) Bash(node *)
effort: high
disable-model-invocation: true
---

# Start implementation

Implement the solution defined in a validated Spec document.

## Context

- Jira key: $key
- Branch: !`git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "detached"`
- Workspace lessons: read `.github/lessons.md` and any `apps/*/github/lessons.md`
  relevant to the spec's implementation paths before starting

## Instructions

Read `.github/agents/implementation-workflow-orchestrator.agent.md` in full and
execute its workflow exactly as written.

When a Jira key is provided (`$key`), the orchestrator resolves the spec path as
`docs/specs/$key/SPEC-$key*.md` — no manual attachment needed.

If `$key` is empty and no spec file is attached, ask the user to provide either
a Jira key or attach the spec file before proceeding.
