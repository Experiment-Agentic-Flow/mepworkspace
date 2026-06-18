---
description: >
  Comprehensive review of a Bitbucket pull request. Fetches PR metadata, diff, commits,
  and reviewer comments via eTools MCP, then runs Angular Reviewer checks for architecture,
  security, performance, and test coverage. Outputs a structured review report with
  prioritised findings.
argument-hint: <PR_ID>
arguments: [pr_id]
allowed-tools: >
  mcp__etools__bitbucket_get-pull-request mcp__etools__bitbucket_get-pr-diff
  mcp__etools__bitbucket_get-commits mcp__etools__bitbucket_get-pr-activities
  mcp__etools__bitbucket_get-file-content mcp__etools__bitbucket_browse-files
  Bash(npx nx *) Bash(git diff *) Bash(git log *) Bash(git show *)
  Read Bash(find . *) Bash(grep *)
effort: high
disable-model-invocation: true
---

# Review PR

Comprehensive review of a Bitbucket pull request. Fetches PR metadata, diff, commits,
  and reviewer comments via eTools MCP, then runs Angular Reviewer checks for architecture,
  security, performance, and test coverage. Outputs a structured review report with
  prioritised findings.

## Step 1 — Fetch PR data

Use eTools MCP Bitbucket tools to fetch all PR data. Do NOT fabricate PR information
and do NOT use the Bitbucket API directly.

- **Project**: `MP` | **Repository**: `mepworkspace` | **PR ID**: `$pr_id`

Execute in order:

1. `mcp__etools__bitbucket_get-pull-request` — PR metadata (title, description, status, branches)
2. `mcp__etools__bitbucket_get-pr-diff` — full code diff
3. `mcp__etools__bitbucket_get-commits` — commit history
4. `mcp__etools__bitbucket_get-pr-activities` — reviewer comments and inline annotations

## Step 2 — Run Angular Reviewer

Read `.github/agents/angular-reviewer.agent.md` in full and execute its review workflow
against the fetched PR data from Step 1.

## Step 3 — Output

Follow `.github/skills/angular-review-output/SKILL.md` for the report format.

## Error handling

- If PR not found: report `PR #$pr_id not found in Project MP / mepworkspace` and stop.
- If eTools MCP is unavailable: report the error and stop — do not attempt manual fetch.
