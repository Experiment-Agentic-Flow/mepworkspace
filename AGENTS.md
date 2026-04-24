# Workspace Agent Policy

## Purpose

This file defines workspace-wide rules for agents operating in this Nx monorepo.

## Nx-First Execution

- Prefer Nx-aware tooling and Nx commands over underlying tools when running build, lint, test, serve, e2e, graph, or generation tasks.
- Prefer Nx MCP capabilities when available. If an MCP tool is unavailable, fall back to the equivalent Nx CLI command.
- For repository architecture questions, inspect the workspace graph before inferring structure.
- For project-specific work, inspect the owning project's targets and dependencies before running commands.
- For Nx configuration or graph issues, use Nx graph or project inspection tools before suggesting fixes.

## Project Discovery

- Identify the owning app or library for each changed file before making code or task decisions.
- Prefer targeted project runs for single-project changes.
- Prefer affected-scope Nx commands for changes spanning multiple projects.
- Before generation, inspect available generators and schema options rather than assuming defaults.
- When creating new libraries, preserve repository tagging conventions such as `domain:*`, `type:*`, and `scope:lib`.

## Validation Defaults

- After code changes, prefer targeted validation for the touched project: lint, test, and build when relevant.
- Use the smallest verification scope that proves the change.
- Do not default to workspace-wide commands unless the user asks or the change genuinely spans the workspace.
- Use current task output and running-task inspection to diagnose failures before re-running commands.
- Do not offer to rerun continuous tasks. If a rerun is needed, use `nx run <taskId>` explicitly.

## Long-Running Tasks

- Do not start serve, watch, or other continuous tasks unless the user asked for them or they are required to verify the requested change.
- If a long-running task is already active, prefer inspecting its output over starting a duplicate process.

## Specialized Agents

- Use specialized agents for focused workflows such as review, specs generation, unit test generation, backend discovery, and git operations.
- Do not duplicate those workflows in this file; keep only the routing principle here.
