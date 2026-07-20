---
agent: 'Angular Reviewer'
tools:
  [
    'execute',
    'read',
    'agent',
    'search',
    'nx-mcp-server/*',
    'etools/bitbucket_get-pull-request',
    'etools/bitbucket_get-pr-diff',
    'etools/bitbucket_get-commits',
    'etools/bitbucket_get-pr-activities',
    'etools/bitbucket_get-file-content',
    'etools/bitbucket_list-pull-requests',
  ]
description: 'Comprehensive review of a pull request from Bitbucket using PR ID'
argument-hint: '<PR_ID>'
---

# Review PR

Perform a comprehensive architectural, code quality, and security review of a pull request using its Bitbucket PR ID.

## Command Usage

```
/review pr <PR_ID>
```

**Examples**:

```bash
# Review a pull request
/review pr 4821

# Review another PR
/review pr 5042
```

## Bitbucket Configuration

- **Project**: `MP`
- **Repository**: `mepworkspace`

## Review Workflow

The comprehensive PR review follows this sequence:

```
┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│   Fetch PR   │───▶│  Analyze     │───▶│  Assess      │───▶│  Evaluate    │───▶│  Summarize   │
│   Metadata   │    │  Code & Diff │    │  Architecture│    │  Testing &   │    │  Findings &  │
│              │    │  Changes     │    │  & Patterns  │    │  Coverage    │    │  Recommend   │
└──────────────┘    └──────────────┘    └──────────────┘    └──────────────┘    └──────────────┘
       │                   │                    │                   │                    │
       ▼                   ▼                    ▼                   ▼                    ▼
  PR info            Changed files        Nx impacts        Test results        Review summary
  Status             Code quality         Dependency graph   Coverage gaps       Action items
  Branches           Security issues      Angular patterns   Performance         Blocking issues
```

## Step-by-Step Process

### 1. Fetch PR Metadata

**Context-first policy**: If the PR diff and metadata are already present in the current Copilot context window (e.g. this prompt was invoked from a chat session that already contains the diff), skip steps 1–4 and proceed directly to **Step 2 (Analyze Code Changes)**.

**If no diff is present in context**, use the eTools MCP Bitbucket tools to fetch PR data. Do NOT fabricate PR information and do NOT use the Bitbucket API directly.

Execute the following tool calls in order:

1. **`etools/bitbucket_get-pull-request`** — fetch PR metadata
   - `project`: `MP`
   - `repository`: `mepworkspace`
   - `pullRequestId`: `<PR_ID>`

2. **`etools/bitbucket_get-pr-diff`** — fetch the full code diff
   - `project`: `MP`
   - `repository`: `mepworkspace`
   - `pullRequestId`: `<PR_ID>`

3. **`etools/bitbucket_get-commits`** — fetch commit history for the PR
   - `project`: `MP`
   - `repository`: `mepworkspace`
   - `pullRequestId`: `<PR_ID>`

4. **`etools/bitbucket_get-pr-activities`** — fetch reviewer comments and inline feedback
   - `project`: `MP`
   - `repository`: `mepworkspace`
   - `pullRequestId`: `<PR_ID>`

From the results, extract:

- **PR Details**: Title, description, status, author, reviewers
- **Branch Information**: Source and target branches, merge strategy
- **Change Statistics**: Files changed, lines added/deleted, complexity metrics
- **Review Status**: Approval count, pending reviews, inline annotations, reviewer comments
- **Commit History**: Commit count, commit messages, author info

### 2. Analyze Code Changes

Examine the actual code modifications in detail:

**File-Level Analysis**:

- Identify all changed files and their paths
- Categorize changes (new files, deletions, modifications)
- Calculate change magnitude per file (large refactors vs. small tweaks)
- Flag significant deletions or removals

**Code Quality**:

- Check for lint violations, formatting inconsistencies
- Identify duplicate code or similar patterns
- Look for overly complex logic (cyclomatic complexity)
- Assess naming conventions and clarity
- Check proper TypeScript types and strict null checks

**Security Review** (See [security-practices](../instructions/security.instructions.md)):

- XSS vulnerabilities (unsafe innerHTML, [innerHTML] binding, bypassSecurityTrustHtml)
- CSRF token handling and validation
- Authentication/authorization logic correctness
- Sensitive data exposure (logs, error messages, local storage)
- Dependency vulnerabilities or supply chain risks
- Secret management (no hardcoded credentials)

### 3. Assess Architecture & Nx Patterns

Evaluate the PR against workspace architecture standards:

**Nx Project Graph**:

- Verify affected projects and their dependencies
- Check for forbidden import violations
- Validate library layering (feature → ui → data-access)
- Assess domain boundary compliance

**Angular 21+ Patterns** (See [angular-patterns](../skills/angular-patterns/SKILL.md)):

- Standalone component usage consistency
- Signal vs Observable usage (prefer signals for local state)
- Control flow syntax (new @if, @for, @switch vs *ngIf, *ngFor)
- Dependency injection module organization
- RxJS subscription management and memory leaks
- Angular version compatibility (targeting Angular 21+)

**Code Organization**:

- Public API surface (barrel exports in index.ts)
- Component/service file structure
- Module exports and re-exports
- Unused imports or variables

### 4. Evaluate Testing & Coverage

Assess the test quality and coverage:

**Test Presence**:

- Are unit tests added/updated alongside code changes?
- Is coverage for new/modified code adequate?
- Are e2e tests added for user-facing features?

**Test Quality**:

- Tests are meaningful, not just increasing coverage percentage
- Tests validate behavior, not implementation details
- Proper test isolation (no side effects between tests)
- Clear test names that describe the scenario

**Coverage Gaps**:

- Missing edge case coverage
- Untested error paths
- Conditional logic not fully tested
- Integration test gaps for cross-service scenarios

### 5. Summarize & Recommend

Provide a structured review summary with actionable feedback:

**Review Summary Format**:

```
## ✅ Strengths
- List significant positives (security improvements, good test coverage, clean code, etc.)

## ⚠️ Issues by Severity

### 🔴 Critical
- **Issue**: [description]
- **Impact**: [why this matters]
- **Recommendation**: [how to fix]
- **Reference**: [related file/line if applicable]

### 🟠 High
- [Same structure as critical]

### 🟡 Medium
- [Same structure as critical]

### 🟢 Minor/Nitpicks
- List minor style or documentation suggestions

## 📊 Metrics
- **Files Changed**: X
- **Total Lines**: +X / -X
- **Test Coverage**: X%
- **Type Coverage**: X%
- **Affected Projects**: [list]

## 🎯 Key Questions for Author
- What is the business intent behind this change?
- Have you considered edge cases for [specific scenario]?
- How does this impact performance for [relevant feature]?

## ✨ Next Steps
- Required fixes (blocking merge)
- Recommended improvements (nice-to-have)
- Testing verification checklist
```

## Review Checklist

Use this checklist to ensure comprehensive review:

### Code Quality

- [ ] Code follows workspace naming conventions (PascalCase components, Service suffix, etc.)
- [ ] No console.log or debug code in production files
- [ ] Proper error handling (not silently failing)
- [ ] Comments for non-obvious logic
- [ ] No unnecessary type assertions or `any` types
- [ ] Proper null/undefined checks

### Angular/Nx Architecture

- [ ] Follows domain layering (feature → ui → data-access)
- [ ] No forbidden imports across domain boundaries
- [ ] Uses standalone components where applicable
- [ ] Proper service injection and dependency management
- [ ] RxJS subscriptions properly managed (no memory leaks)

### Security

- [ ] No XSS vulnerabilities
- [ ] Proper CSRF token handling
- [ ] No hardcoded secrets, API keys, or credentials
- [ ] User input properly sanitized
- [ ] Authentication checks in place for protected routes
- [ ] No sensitive data in error messages or logs

### Testing

- [ ] Unit tests added for new code
- [ ] Tests are meaningful and maintainable
- [ ] Edge cases and error paths covered
- [ ] E2E tests for user-facing features
- [ ] Coverage meets the enforced workspace threshold (100% per jest.config.mts)

### Performance

- [ ] No obvious performance regressions
- [ ] Large arrays use trackBy in \*ngFor
- [ ] OnPush change detection where applicable
- [ ] No unnecessary subscriptions or memory leaks
- [ ] Bundle size impact assessed

### Documentation & Commits

- [ ] PR title is descriptive
- [ ] PR description explains the why, not just the what
- [ ] Commit messages follow conventional commits
- [ ] README or documentation updated if needed
- [ ] Breaking changes clearly documented

## Priority Levels

Use these priority levels when cataloging issues:

- 🔴 **Critical**: Security vulnerabilities, build failures, test failures, breaking changes without migration
- 🟠 **High**: Architectural violations, forbidden imports, memory leaks, significant performance degradation, accessibility issues
- 🟡 **Medium**: Code style violations, complexity issues, incomplete test coverage, suboptimal patterns
- 🟢 **Low**: Nitpicks, suggestions, documentation improvements, naming preferences

## Tips for Effective Reviews

1. **Be Constructive**: Phrase feedback as questions or suggestions, not demands
2. **Provide Examples**: Link to similar code or established patterns when suggesting changes
3. **Consider Context**: Ask clarifying questions if the intent isn't clear
4. **Prioritize**: Focus first on critical issues, then high-priority architectural concerns
5. **Acknowledge Trade-Offs**: Recognize that perfect is the enemy of good
6. **Look for Intent**: Understand what the author was trying to accomplish before critiquing the implementation
