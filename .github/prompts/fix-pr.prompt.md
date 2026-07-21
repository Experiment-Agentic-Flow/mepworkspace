---
agent: 'Angular Reviewer'
tools:
  [
    'read',
    'edit',
    'search',
    'nx-mcp-server/*',
    'agent',
    'etools/bitbucket_get-pull-request',
    'etools/bitbucket_get-pr-diff',
    'etools/bitbucket_get-commits',
    'etools/bitbucket_get-pr-activities',
    'etools/bitbucket_get-file-content',
    'etools/bitbucket_browse-files',
    'etools/bitbucket_list-pull-requests',
    'execute',
  ]
description: 'Analyze and fix pull request feedback based on PR ID from Bitbucket'
argument-hint: '<PR_ID> [--dry-run] [--skip-tests] [--auto-commit] [--priority=<level>] [-y]'
---

# Fix PR

Analyze Bitbucket pull request feedback and automatically apply fixes to address reviewer comments and CI failures.

**You MUST use the etools MCP Bitbucket tools to fetch PR data. Do NOT skip this step or fabricate PR information.**

**DO NOT USE Bitbucket API directly or any other method to obtain PR details. All information must come from the specified etools MCP tools.**

## Command Usage

```
/fix pr <PR_ID> [flags]
```

**Examples**:

```
# Standard usage - analyze and fix PR issues
/fix pr 4821

# Dry run - analyze issues without applying fixes
/fix pr 4821 --dry-run

# Skip running tests after applying fixes
/fix pr 4821 --skip-tests

# Auto-commit fixes after resolution
/fix pr 4821 --auto-commit

# Only fix critical and high priority issues
/fix pr 4821 --priority=high
```

## Bitbucket Configuration

- **Project**: `MP`
- **Repository**: `mepworkspace`

## Workflow Overview

The fix process follows this sequence:

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  Fetch PR   │───▶│   Analyze   │───▶│    Apply    │───▶│   Verify    │───▶│   Report    │
│   Details   │    │  Feedback   │    │    Fixes    │    │   Changes   │    │   Summary   │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
       │                  │                  │                  │                  │
       ▼                  ▼                  ▼                  ▼                  ▼
  PR metadata       Review comments     Code edits        Run tests          Fix summary
  Diff analysis     CI failures         Lint/format       Run lint           Next steps
  Branch info       Build errors        Security fixes    Verify build       Commit msg
```

## Step-by-Step Process

### 1. Fetch PR Details

Call the following etools MCP tools in sequence to gather all PR data. Do NOT ask the user to supply this information manually.

1. **PR metadata and description**:
   `etools/bitbucket_get-pull-request` — project: `MP`, repo: `mepworkspace`, prId: `<PR_ID>`
   → Capture: title, description, status, source branch, target branch

2. **Changed files and diff**:
   `etools/bitbucket_get-pr-diff` — project: `MP`, repo: `mepworkspace`, prId: `<PR_ID>`
   → Capture: list of modified files and their diffs

3. **Review comments and inline feedback**:
   `etools/bitbucket_get-pr-activities` — project: `MP`, repo: `mepworkspace`, prId: `<PR_ID>`
   → Capture: all reviewer comments, inline annotations, approval status

4. **Commit history**:
   `etools/bitbucket_get-commits` — project: `MP`, repo: `mepworkspace`, prId: `<PR_ID>`
   → Capture: commit messages and authors

### 2. Analyze Feedback

Classify and prioritize issues:

**Priority Levels**:

- 🔴 **Critical**: Build failures, test failures, security vulnerabilities
- 🟠 **High**: Architectural violations, forbidden imports, memory leaks, **new production class/component/service with no companion `*.spec.ts`**
- 🟡 **Medium**: Code style, complexity issues, coverage gaps on existing specs
- 🟢 **Low**: Nitpicks, suggestions, documentation improvements

> **Missing-spec classification**: A **new** exported class/component/service/effect/reducer/facade added in the PR with **no** co-located `*.spec.ts` is a 🟠 **High** issue — it is never demoted to Medium and is not skipped by `--priority=high` or `--priority=critical`. A _coverage gap_ on a class that already has a spec remains 🟡 Medium.

**Issue Categories**:

- **Build Errors**: Compilation failures, missing dependencies
- **Test Failures**: Failing unit/e2e tests
- **Lint Issues**: ESLint, Prettier violations
- **Security**: XSS risks, unsafe operations, exposed secrets
- **Architecture**: Nx boundary violations, improper layering
- **Angular Patterns**: Non-standalone components, old control flow, missing signals
- **Performance**: Missing track by, unoptimized subscriptions, memory leaks
- **Code Quality**: High complexity, deep nesting (>4 levels), missing readonly
- **Testing**: Missing companion specs for new classes (High), inadequate coverage on existing specs (Medium)

### 3. Apply Fixes

Execute fixes in priority order. When `--priority=<level>` is set, run only sections at or above the specified level: `critical` runs 3.1 only; `high` runs 3.1–3.2; `medium` runs 3.1–3.3; `low` (default) runs all sections.

#### 3.1 Critical Fixes (Automated)

**Build Errors**:

```bash
# Check for compilation errors
npx nx build <affected-project> --verbose

# Fix missing dependencies
npm install <missing-package> --legacy-peer-deps

# Verify workspace is in sync
npx nx graph --affected --base=origin/develop --head=HEAD
```

**Test Failures**:

```bash
# Run failed tests
npx nx test <affected-project> --watch=false

# Review test output and fix assertions
# Update snapshots if needed
npx nx test <affected-project> --updateSnapshot
```

**Security Issues**:

- Replace `bypassSecurityTrust*` with safe alternatives
- Sanitize user inputs using Angular's `DomSanitizer`
- Remove exposed secrets/tokens and move them to environment variables
- Add CSP headers if missing

```typescript
// ❌ Before: unsafe DOM trust
@Component({ template: '<div [innerHTML]="html"></div>' })
export class ExampleComponent {
  readonly html = this.sanitizer.bypassSecurityTrustHtml(userInput);
  constructor(private sanitizer: DomSanitizer) {}
}

// ✅ After: sanitize through Angular's safe pipe or sanitizer
@Component({ template: '<div [innerHTML]="html"></div>' })
export class ExampleComponent {
  private readonly sanitizer = inject(DomSanitizer);
  readonly html = this.sanitizer.sanitize(SecurityContext.HTML, userInput) ?? '';
}

// ❌ Before: hardcoded secret
const API_KEY = 'sk-abc123';

// ✅ After: use environment variable
const API_KEY = environment.apiKey; // set via build-time environment files
```

#### 3.2 High Priority Fixes

**Missing Companion Specs** (new class without a `*.spec.ts`):

- For every new exported class/component/service/effect/reducer/facade in the PR diff, verify a co-located `*.spec.ts` exists and covers it.
- If missing, generate it via the Unit Test Generator (`.github/agents/unit-test-generator.agent.md`), following `.github/skills/unit-testing/SKILL.md`, and confirm 100% coverage on the affected project.
- This item is fixed whenever section 3.2 runs (i.e. `--priority=high` and lower) — it is not gated behind the Medium tier.

```bash
# Confirm the new class is covered after generating its spec
npx nx test <affected-project> --coverage --watch=false
```

**Nx Boundary Violations**:

- Identify forbidden imports using `nx_project_details`
- Refactor to respect layering rules (ui → util, data-access → util/domain)
- Move shared logic to appropriate shared libraries

**Angular Pattern Violations**:

```typescript
// ❌ Before: Legacy patterns
@Component({
  selector: 'mep-example', // workspace prefix is 'mep-'; never change existing selectors here
  templateUrl: './example.component.html',
})
export class ExampleComponent {
  value = signal(0);

  ngOnInit() {
    // Imperative logic
  }
}

// ✅ After: Modern Angular 21+ patterns
@Component({
  selector: 'mep-example', // keep the existing selector unchanged — rename in a separate commit if needed
  templateUrl: './example.component.html',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExampleComponent {
  readonly value = signal(0);

  constructor() {
    // Use constructor or signals
  }
}
```

**Control Flow Migration**:

```html
<!-- ❌ Before: Legacy structural directives -->
<div *ngIf="items.length > 0">
  <div *ngFor="let item of items">{{ item.name }}</div>
</div>

<!-- ✅ After: Modern control flow -->
@if (items().length > 0) { @for (item of items(); track item.id) {
<div>{{ item.name }}</div>
} }
```

#### 3.3 Medium Priority Fixes

**Code Style & Formatting**:

```bash
# Auto-fix linting issues
npx nx lint <affected-project> --fix

# Format all changed files (formats all tracked files in scope)
npx nx format:write
```

**Missing readonly Modifiers**:

```typescript
// ❌ Before
class ExampleService {
  private http = inject(HttpClient);
  private config = { timeout: 3000 };
}

// ✅ After
class ExampleService {
  private readonly http = inject(HttpClient);
  private readonly config = { timeout: 3000 };
}
```

**Reduce Nesting (≤4 levels)**:

```typescript
// ❌ Before: Deep nesting
function process() {
  if (condition1) {
    if (condition2) {
      if (condition3) {
        if (condition4) {
          if (condition5) {
            // Level 5 - too deep!
            // logic
          }
        }
      }
    }
  }
}

// ✅ After: Early returns
function process() {
  if (!condition1) return;
  if (!condition2) return;
  if (!condition3) return;
  if (!condition4) return;
  if (!condition5) return;
  // logic
}
```

#### 3.4 Low Priority Fixes (Optional)

- Add JSDoc comments for public APIs
- Update README files
- Improve error messages
- Add accessibility attributes

### 4. Verify Changes

Run comprehensive checks:

```bash
# Check for TypeScript errors
npx nx build <affected-projects> --parallel

# Run affected tests
npx nx affected --target=test --base=origin/develop --head=HEAD

# Lint affected projects
npx nx affected --target=lint --base=origin/develop --head=HEAD --fix

# Format code
npx nx format:write

# Verify Nx graph integrity
npx nx graph --affected --base=origin/develop --head=HEAD
```

### 5. Report Summary

Generate a comprehensive fix report:

```markdown
## PR #<PR_ID> Fix Summary

**Status**: ✅ Fixed | ⚠️ Partially Fixed | ❌ Failed

### Issues Addressed

#### 🔴 Critical (X/Y resolved)

- [x] Build failure in `libs/example/feature` - Fixed missing import
- [x] Test failure in `ExampleComponent.spec.ts` - Updated mock data
- [ ] Security: Exposed API key in config - **MANUAL REVIEW REQUIRED**

#### 🟠 High Priority (X/Y resolved)

- [x] Nx boundary violation: `feature` importing from sibling `feature`
- [x] Missing `standalone: true` in 3 components

#### 🟡 Medium Priority (X/Y resolved)

- [x] ESLint errors: 12 issues fixed
- [x] Missing `readonly` on 8 class fields

#### 🟢 Low Priority (X/Y resolved)

- [x] Code formatting applied
- [ ] Missing JSDoc comments - Skipped (low priority)

### Changes Applied

**Modified Files**: 14

- `libs/example/feature/src/lib/example.component.ts`
- `libs/example/data-access/src/lib/example.service.ts`
- ...

**Tests Updated**: 3

- `example.component.spec.ts`
- `example.service.spec.ts`

**Verification Results**:

- ✅ Build: Passing
- ✅ Tests: 127 passed
- ✅ Lint: No errors
- ✅ Format: Applied

### Remaining Issues

1. **Manual Review Required**:
   - Security: Line 42 in `config.ts` contains potential secret
   - Architecture: Consider extracting shared logic to `libs/shared/util`

2. **Follow-up Tasks**:
   - Add e2e tests for new user flow
   - Update documentation for API changes

### Next Steps

# Review changes

git diff origin/develop...HEAD

# Commit fixes using the template below (skipped when --auto-commit is used)

git add .
git commit -m "fix(pr-<PR_ID>): <Short description>

<Detailed description of changes>

- Fixed issues: <list key issues>
- Updated tests: <list test changes>
- Applied formatting and linting

Addresses feedback from PR #<PR_ID>
Reviewers: @<reviewer-names>"

# Push to feature branch

git push origin <source-branch>
```

## Flags & Options

| Flag                 | Description                                                                                                                                                               |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--dry-run`          | Analyze and report issues without applying any fixes. Output uses the same Step 5 report template with all items marked pending. Re-run without this flag to apply fixes. |
| `--skip-tests`       | Skip running tests after applying fixes                                                                                                                                   |
| `--auto-commit`      | Commit changes locally after all fixes pass verification. Does **not** push — push remains manual.                                                                        |
| `--priority=<level>` | Only fix issues at or above the specified level: `critical` (3.1 only), `high` (3.1–3.2), `medium` (3.1–3.3), `low` / default (all).                                      |
| `-y`, `--yes`        | Skip any confirmation prompts (e.g. before applying security-related changes or bulk rewrites)                                                                            |

## Review Focus Areas

The fix process addresses issues identified by the Angular Reviewer agent:

1. **Architecture**: Nx layering, domain boundaries, forbidden imports
2. **Angular Patterns**: Standalone components, modern control flow, signals
3. **Reactivity**: Signal usage, proper RxJS patterns, subscription hygiene
4. **Performance**: Track by functions, defer blocks, template optimization
5. **Security**: XSS prevention, safe DOM operations, secret handling
6. **Immutability**: Readonly fields, const usage, immutable state
7. **Complexity**: Function nesting (≤4 levels), cyclomatic complexity
8. **Testing**: Unit test coverage, missing test cases, test quality

## Error Handling

**PR Not Found**:

```markdown
❌ Error: PR #<PR_ID> not found in Bitbucket
Please verify the PR ID and ensure you have access to the repository.
Project: MP | Repository: mepworkspace
```

**Merge Conflicts**:

```markdown
⚠️ Warning: Merge conflicts detected
Please resolve conflicts manually before applying automated fixes.

Files with conflicts:

- libs/example/feature/src/lib/example.component.ts
- libs/shared/data-access/src/lib/api.service.ts
```

**Build Failures After Fixes**:

```markdown
❌ Error: Build failed after applying fixes
Reverting changes...

# Stash changes to restore a clean working tree

git stash

# Or discard all unstaged changes

git checkout -- .

Check the error output above and address manually, or run with --dry-run to preview changes.
```

## Integration with Other Agents

- Delegates to **Angular Reviewer** for comprehensive code review
- Uses **Git Operator** for branch and commit operations
- Leverages **Tech Researcher** for complex refactoring decisions
- Consults **Nx MCP Server** for workspace structure and dependencies

## Best Practices

1. **Always review changes** before committing (use `--dry-run` first)
2. **Run full test suite** before pushing fixes
3. **Update PR description** with fix summary
4. **Request re-review** from original reviewers
5. **Link related issues** in commit messages
6. **Document breaking changes** if any
7. **Verify Nx graph** remains valid after fixes

## Related Documentation

- [Angular Reviewer Agent](../agents/angular-reviewer.agent.md)
- [Angular Patterns Skill](../skills/angular-patterns/SKILL.md)
- [Nx Patterns Skill](../skills/nx-patterns/SKILL.md)
- [Security Practices Skill](../skills/security-practices/SKILL.md)
- [Review Branch Changes Prompt](./review-branch-changes.prompt.md)
