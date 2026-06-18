---
description: >
  Review all changes on the current branch versus develop. Runs git diff and Nx affected
  analysis, then invokes the Angular Reviewer for architecture, security, performance,
  and test adequacy checks. Produces a structured review report with prioritised findings.
allowed-tools: >
  Bash(git *) Bash(npx nx *) Read Bash(find . *) Bash(grep *)
effort: medium
disable-model-invocation: true
---

# Review branch

Review all changes on the current branch versus develop. Runs git diff and Nx affected
analysis, then invokes the Angular Reviewer for architecture, security, performance,
and test adequacy checks. Produces a structured review report with prioritised findings.

## Step 1 — Fetch diff and impact

- Branch: !`git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "detached"`

Run:

```bash
git fetch origin develop:refs/remotes/origin/develop
git diff origin/develop...HEAD
npx nx show projects --affected --base=origin/develop --head=HEAD
```

## Step 2 — Invoke Angular Reviewer

Read `.github/agents/angular-reviewer.agent.md` in full and execute its review workflow
against the diff from Step 1. Treat the diff as the "single file | staged diff" scope
(not a Bitbucket PR — skip any eTools MCP fetching).

## Step 3 — Output

Follow `.github/skills/angular-review-output/SKILL.md` for the report format.

## Error handling

- If working tree is dirty, note unstaged changes in the report but continue.
- If no diff vs develop, report "No changes detected vs origin/develop" and stop.
