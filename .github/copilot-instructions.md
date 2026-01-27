# GitHub Copilot Configuration for MEP Workspace

> Angular monorepo configuration for Mechanical, Electrical, and Plumbing (MEP) solutions

## Angular Version & Modern Practices

![Angular](https://img.shields.io/badge/Angular-20+-DD0031?style=flat&logo=angular&logoColor=white)
![RxJS](https://img.shields.io/badge/RxJS-7.8+-B7178C?style=flat&logo=reactivex&logoColor=white)
![NX](https://img.shields.io/badge/NX-21+-143055?style=flat&logo=nx&logoColor=white)

All code must follow **Angular 20+** practices:

| Feature              | Implementation Approach                                                                                                                                                                                                                                           |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Components           | Standalone components by default                                                                                                                                                                                                                                  |
| State Management     | Signal-based for local state, NgRx for global state                                                                                                                                                                                                               |
| Forms                | Fully typed reactive forms with typesafe controls                                                                                                                                                                                                                 |
| Reactive Programming | RxJS 7.8+ with takeUntilDestroyed pattern                                                                                                                                                                                                                         |
| Dependency Injection | `inject()` function over constructor injection where appropriate                                                                                                                                                                                                  |
| Component Inputs     | Required inputs for mandatory data                                                                                                                                                                                                                                |
| Component Templates  | Self-closing tags for components without content                                                                                                                                                                                                                  |
| Optimization         | Defer blocks for lazy loading                                                                                                                                                                                                                                     |
| Routing              | Lazy loading with standalone component routes                                                                                                                                                                                                                     |
| Control Flow         | Always use the new built-in control flow syntax: `@if`, `@for`, `@switch`, `@defer`. Do not use legacy `*ngIf`, `*ngFor`, `*ngSwitch*` unless maintaining backwards compatibility in legacy-only code. Prefer `@for (...; track item.id)` with explicit tracking. |

## Configuration Structure

### Core Configuration Files

| File                                                                                               | Purpose                                |
| -------------------------------------------------------------------------------------------------- | -------------------------------------- |
| [`instructions/workspace-context.instructions.md`](instructions/workspace-context.instructions.md) | Monorepo structure, naming conventions |
| [`instructions/security.instructions.md`](instructions/security.instructions.md)                   | Security practices, XSS prevention     |
| [`instructions/nx.instructions.md`](instructions/nx.instructions.md)                               | NX patterns, library structures        |
| [`prompts/snippet-ts.prompt.md`](prompts/snippet-ts.prompt.md)                                     | Code templates and patterns            |

### App & Library-Specific Configurations

- `apps/{app-name}/.copilotrc`: Application-specific patterns
- `libs/{domain}/{feature-name}/{type}/.copilotrc`: Feature library configurations

## Quick Commands

### Code Generation

| Command              | Purpose                                  |
| -------------------- | ---------------------------------------- |
| `/snippet component` | Generate an Angular component            |
| `/snippet service`   | Create a service with proper DI patterns |
| `/snippet test`      | Generate component test boilerplate      |
| `/npx nx generate`   | Access NX code generation commands       |

### Code Quality & Reviews

All review commands utilize the dedicated Angular Reviewer agent mode (`agents/angular-reviewer.agent.md`) which enforces:
- Nx layering & architectural boundaries
- Modern Angular 20+ patterns (standalone, signals, `@if/@for/@defer`)
- RxJS hygiene & subscription management (`takeUntilDestroyed`)
- Performance heuristics (tracking expressions, defer blocks, signal adoption)
- Security & a11y scanning
- Test adequacy & risk scoring

| Command | Purpose | Mode Behavior |
|---------|---------|---------------|
| `/review` | General code review of current file or staged changes | Runs Angular Reviewer heuristics on open file/diff |
| `/review performance` | Find performance bottlenecks | Focuses on change detection, list rendering, heavy template logic |
| `/review security` | Security vulnerability check | Flags XSS, unsafe HTML, secrets, insecure patterns |
| `/review best-practices` | Suggest Angular best practices | Emphasizes modern control flow, signals, DI patterns |
| `/review accessibility` | Review for a11y issues | Checks semantics, focus handling, discernible names |
| `/review complexity` | Identify code for refactoring | Highlights cyclomatic hotspots & architectural smells |
| `/review branch` | Comprehensive review of current branch changes vs develop |
| `/refactor` | Get refactoring suggestions | Provides minimal safe patch or stepwise plan |
| `/doc generate` | Create component/service documentation | Summarizes public API & usage notes |
| `/commit` | Generate commit messages following conventions | Scans staged changes, produces structured message |
| `/scan secrets` | Check for committed credentials | Pattern + heuristic scan for tokens/passwords |
| `/fix pr <id>` | Fix review comments on specific PR | Fetches PR review comments and applies fixes following Angular Reviewer best practices |

### Workflow Automation

| Command | Purpose | Mode Behavior |
|---------|---------|---------------|
| `/create-specs <JIRA-KEY>` | Generate implementation-ready Specs from Jira ticket | Fetches Jira ticket → analyzes codebase → generates Specs → validates quality → creates branch → commits locally → prompts for push confirmation → updates Jira. Use `--push` flag to skip confirmation and auto-push. |

#### AI-Powered Specs Generation

The `/create-specs` command provides end-to-end automation for converting Jira tickets into detailed, implementation-ready Specs.

**Usage**:
```
/create-specs HON-123
```

**What it does**:
1. **Requirement Analysis** (Jira Analyst): Fetches Jira ticket details, extracts metadata, analyzes description/comments/attachments, automatically extracts content from attached Google Docs/Presentations using OAuth authentication, generates Requirement Brief with user stories and acceptance criteria
2. **Route by Issue Type**: Determines workflow path based on issue type (Epic → specialized Epic agents, Spike → Spike agents, Story/Task → default agents)
3. **Technical Research** (Tech Researcher variant):
   - Uses Nx MCP tools to analyze monorepo structure and project dependencies
   - Performs semantic search to find similar features and existing patterns
   - Discovers backend service dependencies (APIs, Swagger specs, endpoints, authentication)
   - Invokes Plan Agent for structured implementation breakdown
   - Generates comprehensive Technical Context with file paths, commands, and DTOs
4. **Spec Generation** (Specs Writer variant):
   - Synthesizes Requirement Brief and Technical Context into formal Specs
   - Applies Angular 20+ patterns and Nx layering conventions
   - Creates appropriate Specs type: `SPEC-{KEY}-Plan.md` (Story/Task), `SPEC-{KEY}-Epic.md` (Epic), or `SPEC-{KEY}-Spike.md` (Spike)
   - Includes security analysis, testing strategy, and risk assessment
5. **Quality Validation** (Angular Reviewer): Scans Specs for architectural violations, security issues, test adequacy, computes quality score
6. **Git Operations** (Git Operator):
   - Creates feature branch from `develop` with naming convention (`feature/HON-123`, `bugfix/HON-123`, `epic/HON-123`, `spike/HON-123`)
   - Commits Spec file locally with conventional commit message
   - Prompts for push confirmation (default for all issue types; use `--push` flag to skip)
7. **Jira Update** (Optional): Attaches Specs to ticket, adds comment with quality metrics, branch link, and complexity estimate

**Example Workflow**:
```
User: /create-specs HON-456

Copilot:
✅ Specs Generation Complete

Branch Created: feature/HON-456
Specs File: SPEC-HON-456-Plan.md
Quality Score: 85/100
Complexity: 8 story points
Risk: Moderate

View Branch: https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/browse?at=refs%2Fheads%2Ffeature%2FHON-456

Next Steps:
1. Review the Specs in the branch
2. Discuss in grooming/planning session
3. Begin implementation once approved
```

**Specs Contents Include**:
- Overview (goal, success criteria, complexity estimate)
- Background & context (business need, user story)
- Functional & non-functional requirements (performance, security, accessibility)
- Technical architecture (Nx library structure, component design, state management)
- Implementation plan (step-by-step with file paths, code examples)
- Security analysis (threat vectors, mitigation strategies)
- Testing strategy (unit, integration, e2e tests)
- Acceptance criteria checklist
- Risk assessment & mitigation plan

**Quality Gates**:
- Score ≥80: ✅ Proceed (high quality, ready for review)
- Score 60-79: ⚠️ Iterate (apply improvements, max 2 cycles)
- Score <60: ❌ Abort (requires human review, may need ticket clarification)

**Configuration**: See [`prompts/create-specs.prompt.md`](prompts/create-specs.prompt.md)

#### Pull Request Reviews (Bitbucket)

**IMPORTANT:** All PR reviews MUST be performed via the **Bitbucket MCP server** using the Angular Reviewer agent mode (`agents/angular-reviewer.agent.md`) with the following repository details:
- **Bitbucket Project:** `MP`
- **Bitbucket Repository:** `mepworkspace`

##### Reviewing Pull Requests

When a user requests a PR review (e.g. `/review pr 1234`):
1. Use `bitbucket-mcp` to fetch the pull request metadata (title, author, branches).
3. Call the `get_diff` method to retrieve all file changes for the PR.
4. Classify each changed file by Nx layer (apps / libs/{domain}/{feature}/{type}).
5. Detect forbidden imports (ui→feature/data-access, data-access→feature/ui, cross-domain feature coupling).
6. Run Angular Reviewer rule set over each diff hunk (architecture, Angular patterns, signals/RxJS, performance, security, a11y, testing).
7. Aggregate findings; deduplicate repeated violations (one generalized recommendation with examples).
8. Compute Risk Score: `score = 20 + 5*log10(added+1) + 10*violations + 8*security + 4*missing_tests` → classify (Low/Moderate/High/Critical).
9. Output structured review using the response template defined in `agents/angular-reviewer.agent.md` (Summary → Risk Matrix → Detailed Findings → Suggested Patches → Metrics → Follow-up).

If the PR includes new services/components/effects without corresponding spec updates, flag as at least Medium severity (Testing) and include an action item.

##### Minimal Example Interaction
User: `/review pr 4821`
Assistant internal steps:
 - bitbucket-mcp: fetch PR with ID 4821 metadata
 - bitbucket-mcp: get_diff (collect added/removed line counts)
 - Analyze imports & patterns, compile findings
 - Respond with structured Angular Reviewer output

If a specific file subset is requested (e.g. "review PR 4821 focusing on libs/hcui/*"), filter diffs before scoring (document the scope reduction in Summary).

##### Fixing PR Review Comments

**Note:** The `/fix pr` command is intended for **PR authors** to fix their own PRs based on reviewer comments

**IMPORTANT:** All PR fixes MUST use the **Bitbucket MCP server** with:
- **Bitbucket Project:** `MP`
- **Bitbucket Repository:** `mepworkspace`

When a user requests to fix review comments on a specific PR (e.g. `/fix pr 1234`):
1. Use `bitbucket-mcp` to fetch the pull request metadata, comments, and activities.
2. Extract the source branch name from the PR metadata.
3. Checkout the PR's source branch using `run_in_terminal`: `git checkout <source-branch>`.
4. Group comments by file path and categorize by issue type (architecture, security, testing, performance, etc.).
5. For each actionable comment:
   - Read the affected file(s) using `read_file` tool
   - Analyze the context and suggested fix
   - **Apply fixes following Angular Reviewer principles** from `agents/angular-reviewer.agent.md`
   - Apply changes using `replace_string_in_file` or `insert_edit_into_file`
   - Validate with `get_errors` tool
6. Provide summary of changes made and any items requiring manual intervention.
7. Suggest a commit message following conventional commits format that references the PR.

**Important:** Always fetch the latest PR state. If comments conflict or are unclear, ask for clarification before making changes.

##### Minimal Example Interaction
User: `/fix pr 4821`
Assistant: Fetches PR 4821 metadata → extracts source branch → checks out branch → groups comments → applies fixes following Angular Reviewer standards → validates → provides summary.


## Using These Configurations

For **New Components & Services**:
- Reference templates in `prompts/snippet-ts.prompt.md`
- Use the appropriate snippet command for consistent structure
- Ensure adherence to Angular 20+ practices

For **Library Development**:

- Follow NX library patterns (feature, UI, data-access, util)
- Check app/library-specific configurations in `.copilotrc` files
- Use proper tagging for maintainable dependency graph

For **Security Implementation**:
- Review `.github/instructions/security.instructions.md`
- Use Angular's built-in security features
- Follow CSRF protection and XSS prevention guidelines

For **Code Refactoring**:

- Use `/review` commands to identify improvement areas
- Reference patterns in `prompts/snippet-ts.prompt.md`
- Maintain adherence to coding standards during refactoring

### Branch Review Workflow

- Trigger `/review branch` from Copilot Chat to load `.github/prompts/review-branch-changes.prompt.md`
- Run `git fetch origin develop:refs/remotes/origin/develop` before diffing
- Inspect local commits with `git diff origin/develop...HEAD`
- Compare remote state using `git diff origin/develop...@{u}` once an upstream is set
- List affected projects: `npx nx show projects --affected --base=origin/develop --head=HEAD`
- Visualize affected graph (optional): `npx nx graph --affected --base=origin/develop --head=HEAD`

## Extending Configurations

1. Duplicate an existing `.copilotrc` file as starting template
2. Update patterns for specific app/library needs
3. Add domain terminology to enhance Copilot understanding
4. Place in the root of the target app or library directory

## Security Reference

Consult `.github/instructions/security.instructions.md` for the authoritative checklist covering token handling, data access, XSS/CSRF mitigation, routing guards, and alert patterns.
