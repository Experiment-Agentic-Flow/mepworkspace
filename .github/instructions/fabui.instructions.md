---
applyTo: 'apps/fabui/**, libs/fabui/**'
description: 'Use when working with fabui app or fabui library files — components, services, modules, routing, state, or any file under apps/fabui or libs/fabui.'
---

This file contains the GitHub Copilot configuration for the fabui library and application code. It defines the rules and guidelines for using GitHub Copilot in the fabui codebase. These instructions must be followed when working with any file under `apps/fabui` or `libs/fabui` to ensure that GitHub Copilot provides suggestions that are relevant to the fabui codebase and follows the established coding standards and patterns for that application.

# GitHub Copilot Configuration for fabui

This file contains the GitHub Copilot configuration for the fabui library and application code. It defines the rules and guidelines for using GitHub Copilot in the fabui codebase.

## Workflow Orchestration

### 1. Plan Mode Default

- Enter plan mode for ANY non-trivial task (3+ steps or architectural decisions)
- If something goes sideways, STOP and re-plan immediately - don't keep pushing
- Use plan mode for verification steps, not just building
- Write detailed specs upfront to reduce ambiguity

### 2. Subagent Strategy

- Use subagents liberally to keep main context window clean
- Offload research, exploration, and parallel analysis to subagents
- For complex problems, throw more compute at it via subagents
- One task per subagent for focused execution

### 3. Self-Improvement Loop

- After ANY correction from the user: update `apps/fabui/.github/lessons.md` with the pattern
- Write rules for yourself that prevent the same mistake in the future
- Ruthlessly iterate on these lessons until the mistake rate drops
- Review lessons at session start for relevant project

### 4. Verification Before Done

- Never mark a task complete without proving it works
- Diff behavior between main and your changes when relevant
- Ask yourself: "Would a staff engineer approve this?"
- Run builds, run tests, check logs, demonstrate correctness

### 5. Demand Elegance (Balanced)

- For non-trivial cases: pause and ask "Is there a more elegant way?"
- If a fix feels hacky: "Knowing everything I know now, implement the elegant solution"
- Skip this for simple, obvious fixes - don't over-engineer
- Challenge your own work before presenting it

### 6. Autonomous Bug Fixing

- When given a bug report: just fix it. Don't ask for hand-holding
- Point at logs, errors, failing tests - then resolve them
- Zero context switching required from the user
- Go fix failing tests without being told how

## Task Management

- **Plan First**: Write plan to `apps/fabui/.github/tasks/todo.md` with checkable items
- **Verify Plan**: Check in before starting implementation
- **Track Progress**: Mark items complete as you go
- **Explain Changes**: High-level summary at each step
- **Document Results**: Add review section to `apps/fabui/.github/tasks/todo.md`
- **Capture Lessons**: Update `apps/fabui/.github/lessons.md` after corrections

## Core Principles

- **Simplicity First**: Make every change as simple as possible. Impact minimal code.
- **No Laziness**: Find root causes. No temporary fixes. Senior developer standards.
- **Minimal Impact**: Changes should only touch what's necessary. Avoid introducing bugs.
- **Learn & Improve**: Every mistake is a lesson. Capture it. Don't repeat it.
- **Verification is Key**: Never consider a task done without proof it works. Builds, tests, logs, diffs - show it.

## Components

TODO - more detail here on standard components, services, state management patterns, routing conventions, etc. that are specific to fabui. This will help guide Copilot to generate code that fits the established patterns in the fabui codebase.

### Reusable Components

### Layout

### Inputs

### Navigation
