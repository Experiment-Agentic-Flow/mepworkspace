---
description: >
  Analyze and fix Bitbucket PR feedback. Fetches PR metadata, diff, reviewer comments,
  and CI failures via eTools MCP, then applies fixes in priority order (Critical → High
  → Medium → Low). Supports --dry-run, --skip-tests, --auto-commit, --priority, and -y.
argument-hint: <PR_ID> [--dry-run] [--skip-tests] [--auto-commit] [--priority=<level>] [-y]
arguments: [pr_id]
allowed-tools: >
  mcp__etools__bitbucket_get-pull-request mcp__etools__bitbucket_get-pr-diff
  mcp__etools__bitbucket_get-commits mcp__etools__bitbucket_get-pr-activities
  mcp__etools__bitbucket_get-file-content mcp__etools__bitbucket_browse-files
  Bash(npx nx *) Bash(git diff *) Bash(git stash *) Bash(git add *) Bash(git commit *) Bash(git push *) Bash(git status) Bash(git log *)
  Bash(npm run affected:*) Bash(npm run reset) Bash(find . *) Bash(grep *)
  Read Edit Write
effort: high
disable-model-invocation: true
---

# Fix PR

## Command Usage

```bash
/fix-pr <PR_ID> [flags]
```

**Flags**:

| Flag                 | Description                                                                               |
| -------------------- | ----------------------------------------------------------------------------------------- |
| `--dry-run`          | Analyze and report issues without applying fixes. Re-run without flag to apply.           |
| `--skip-tests`       | Skip running tests after applying fixes                                                   |
| `--auto-commit`      | Commit changes locally after all fixes pass. Does NOT push.                               |
| `--priority=<level>` | `critical` (3.1 only), `high` (3.1–3.2), `medium` (3.1–3.3), `low`/default (3.1–3.4, all) |
| `-y`, `--yes`        | Skip confirmation prompts                                                                 |

## Workflow

```markdown
Fetch PR → Analyze Feedback → Apply Fixes → Verify Changes → Report Summary
```

---

## Step 1 — Fetch PR Details

Call these eTools MCP tools in parallel:

1. `mcp__etools__bitbucket_get-pull-request` — project: `MP`, repo: `mepworkspace`, prId: `$pr_id`
   → title, description, status, source/target branch
2. `mcp__etools__bitbucket_get-pr-diff` — project: `MP`, repo: `mepworkspace`, prId: `$pr_id`
   → modified files and diffs
3. `mcp__etools__bitbucket_get-pr-activities` — project: `MP`, repo: `mepworkspace`, prId: `$pr_id`
   → reviewer comments and inline annotations
4. `mcp__etools__bitbucket_get-commits` — project: `MP`, repo: `mepworkspace`, prId: `$pr_id`
   → commit messages and authors

---

## Step 2 — Analyze Feedback

Classify and prioritize issues:

- 🔴 **Critical**: Build failures, test failures, security vulnerabilities
- 🟠 **High**: Architectural violations, forbidden imports, memory leaks
- 🟡 **Medium**: Code style, complexity issues, missing tests
- 🟢 **Low**: Nitpicks, suggestions, documentation

**Categories**: Build Errors, Test Failures, Lint Issues, Security, Architecture,
Angular Patterns, Performance, Code Quality, Testing.

---

## Step 3 — Apply Fixes

Execute in priority order per `--priority` flag (default: all).

### 3.1 Critical Fixes

**Build Errors**:

```bash
npx nx build <affected-project> --verbose
npx nx graph --affected --base=origin/develop --head=HEAD
```

**Test Failures**:

```bash
npx nx test <affected-project> --watch=false
```

**Security Issues**:

- Replace `bypassSecurityTrust*` — use Angular `DomSanitizer.sanitize(SecurityContext.HTML, ...)`
- Remove hardcoded secrets; move to `environment.*`
- Sanitize user input through Angular's template binding `{{ }}` instead of `[innerHTML]`

For correct Angular security patterns, read `.github/skills/security-practices/SKILL.md`.

### 3.2 High Priority Fixes

**Nx Boundary Violations**:

- Identify forbidden imports, refactor to respect layering rules
- For correct Nx patterns, read `.github/skills/nx-patterns/SKILL.md`

**Angular Pattern Violations**:

- Add `standalone: true`, `changeDetection: ChangeDetectionStrategy.OnPush`
- Migrate to modern control flow (`@if`, `@for` with `track`, `@switch`)
- For correct Angular patterns, read `.github/skills/angular-patterns/SKILL.md`

### 3.3 Medium Priority Fixes

**Code Style & Formatting**:

```bash
npx nx lint <affected-project> --fix
npx nx format:write
```

**Missing `readonly` modifiers**: add `readonly` to all class fields assigned only
in the constructor (including DI-injected services).

**Reduce nesting ≤ 4 levels**: use early returns to flatten deeply nested conditionals.

### 3.4 Low Priority Fixes

- JSDoc for public APIs
- README updates
- Improved error messages
- Accessibility attributes

---

## Step 4 — Verify Changes

```bash
npx nx build <affected-projects> --parallel
npx nx affected --target=test --base=origin/develop --head=HEAD
npx nx affected --target=lint --base=origin/develop --head=HEAD --fix
npx nx format:write
```

---

## Step 5 — Report Summary

```markdown
## PR #<PR_ID> Fix Summary

**Status**: ✅ Fixed | ⚠️ Partially Fixed | ❌ Failed

### Issues Addressed

#### 🔴 Critical (X/Y resolved)

#### 🟠 High (X/Y resolved)

#### 🟡 Medium (X/Y resolved)

#### 🟢 Low (X/Y resolved)

### Changes Applied

**Modified Files**: N
**Verification**: Build ✅/❌ | Tests ✅/❌ | Lint ✅/❌

### Remaining Issues

[Any items requiring manual review]

### Next Steps

# Commit (when --auto-commit is not set)

git add .
git commit -m "fix(pr-$pr_id): <description>"

# Review changes before pushing: git diff origin/<source-branch>...HEAD

# Then push manually: git push origin <source-branch>
```

---

## Error Handling

- **PR not found**: report `PR #$pr_id not found in MP/mepworkspace` and stop.
- **Merge conflicts**: list conflicting files and stop — resolve manually first.
- **Build failure after fixes**: stash changes (`git stash`), report the failure, stop.

---

## Integration

- Angular patterns reference: `.github/skills/angular-patterns/SKILL.md`
- Nx boundary rules: `.github/skills/nx-patterns/SKILL.md`
- Security rules: `.github/skills/security-practices/SKILL.md`
- Review output format: `.github/skills/angular-review-output/SKILL.md`
