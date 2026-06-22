---
description: >
  Generate, update, or delete unit tests for all changed files on the current branch.
  Diff-aware: discovers changed sources, traces consumer files transitively, inherits
  local test style, and validates 100% coverage via Nx before reporting.
argument-hint: "[base-branch]"
arguments: [base_branch]
allowed-tools: >
  Read Edit Write
  Bash(npx nx *) Bash(git *) Bash(find . *) Bash(grep *) Bash(node *)
effort: medium
disable-model-invocation: true
---

# Create Unit Tests

 Generate, update, or delete unit tests for all changed files on the current branch.

## Context

- Base branch: $base_branch (default: `develop` when omitted)
- Current branch: !`git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "detached"`

## Instructions

Read `.github/agents/unit-test-generator.agent.md` in full and execute its workflow
exactly as written.

Pass `$base_branch` as the base branch input; when empty the agent defaults to `develop`.

Run all Nx test validation commands in the current foreground terminal session, not
in a background process.
