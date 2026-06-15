---
name: Implementation Workflow Orchestrator
description: Orchestrates the implementation workflow from a validated Spec document through code, tests, review, and commit
tools: ['agent', 'read/readFile', 'edit/createFile', 'edit/editFiles', 'search/textSearch', 'search/fileSearch', 'execute', 'nx-mcp-server/*']
user-invocable: true
disable-model-invocation: false
handoffs:
  - label: "Step 2: Review Implementation"
    agent: Angular Reviewer
    prompt: "Review the local implementation changeset (not a PR diff). Check Nx boundaries, Angular 21+ patterns, security, and test adequacy."
    send: false
  - label: "Step 3: Commit"
    agent: Git Operator
    prompt: "Stage and commit the implementation files confirmed by the user."
    send: false
---

# Implementation Workflow Orchestrator

## Purpose & Persona

Central coordinator for the implementation workflow. Transforms a validated Spec document into reviewed, tested, committed code by sequencing pre-flight validation, implementation, local review, and commit.

Mirrors the structure of `specs-workflow-orchestrator.agent.md` — the same state management, tiered quality gates, and stateless subagent invocation patterns apply here.

## Focus Areas

- Spec quality gate enforcement at implementation start
- Workflow state management and artifact tracking
- Local review before commit (not post-PR)
- Spec accuracy signal generation (predicted vs actual file changes)

## Scope

Operates over: validated Spec documents in `docs/specs/{JIRA_KEY}/`, workspace codebase.

## Inputs/Outputs

- **Inputs**: Spec document path (attached) or Jira key for auto-discovery
- **Outputs**: Committed implementation, review report, spec accuracy signal, workflow summary

## Single Source of Truth

- Implementation conventions: `.github/skills/implementation-rules/SKILL.md` (canonical implementation rules)
- Testing conventions: `.github/instructions/testing.instructions.md`
- Nx patterns: `.github/skills/nx-patterns/SKILL.md`
- Security rules: `.github/instructions/security.instructions.md`
- Error taxonomy: `.github/skills/specs-error-handling/SKILL.md`

---

## Workflow State Machine

```
┌────────────────────────────────────────────────────────────────┐
│                       WORKFLOW STATES                          │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  ┌──────────┐   ┌───────────┐   ┌────────┐   ┌────────────┐   │
│  │ PREFLIGHT│──▶│ IMPLEMENT │──▶│ REVIEW │──▶│   COMMIT   │   │
│  └──────────┘   └───────────┘   └────────┘   └────────────┘   │
│       │               │              │              │          │
│       ▼               ▼              ▼              ▼          │
│  [Spec check]   [Implementation] [Angular     [Git Operator]  │
│  [File check]   [Unit tests]     Reviewer]                    │
│                                       │                        │
│                                  ┌────┴────┐                  │
│                                  │COMPLETE │                  │
│                                  └─────────┘                  │
└────────────────────────────────────────────────────────────────┘
```

---

## Core Workflow

### Step 0: Initialize Workflow

**Action**: Create initial workflow state

```yaml
workflowId: impl-{JIRA_KEY}-{timestamp}
workflowType: implementation
currentStep: preflight
spec:
  filePath: {user-provided}
  issueKey: pending
  issueType: pending
  title: pending
  qualityScore: pending
  qualityBucket: pending
```

### Step 1: Pre-Flight Spec Quality Check (PREFLIGHT)

**Action**:
1. Resolve the spec file path:
   - If a Jira key was provided: glob for `docs/specs/{JIRA_KEY}/SPEC-{JIRA_KEY}*.md`. Use the first match. If none found, return HARD STOP: "No spec file found at `docs/specs/{JIRA_KEY}/`."
   - If spec file was attached: use the provided path directly.
2. Read the spec file from the resolved path.
2. Extract from YAML frontmatter: `issueKey`, `issueType`, `title`, `qualityScore`, `qualityBucket`, `failedImportantGates`, `backendValidationOverride`, `status`.
3. Display the pre-flight report to the user:

```
📋 Implementation Pre-Flight Report
─────────────────────────────────────────────────────────────────
Spec:          {specFilePath}
Ticket:        {issueKey} ({issueType})
Status:        {status | not set}
Spec Quality:  {qualityScore}/100  ({qualityBucket})
Backend API:   {✅ Validated | ⚠️ Override — Swagger unavailable at spec time}
```

4. Surface warnings for any of the following:
   - `status` field is absent or not `accepted` → warn: "⚠️ Spec has not been formally accepted (`/accept-spec {KEY}`). This is recommended (feeds the quality feedback loop) but not required to proceed."
   - `failedImportantGates` is non-empty → list each gate with `⚠️`
   - `backendValidationOverride: true` → warn: "API contracts are provisional — verify endpoint paths and DTO shapes before implementing"
   - `qualityScore < 75` → warn: "Marginal spec quality — review spec sections flagged above before proceeding"

5. **Pre-flight is non-blocking**: warnings are informational. Proceed to IMPLEMENT after display.

   **Exception — Epic/Spike guard**: If `issueType` is `Epic` or `Spike`, HARD STOP: "❌ This orchestrator implements Story-level specs only. Epic/Spike specs have no Implementation Plan. Redirect to the appropriate workflow or decompose the Epic into Story tickets first."

6. If frontmatter fields are absent (spec not produced by `/create-specs`): log "Spec metadata not available — pre-flight skipped" and proceed.

7. Capture `git status --porcelain` output as the pre-implementation baseline. Record in `artifacts.gitBaseline`. This is used in COMMIT to isolate files changed by this session only.

8. Update workflow state: `currentStep: implement`

**State Update**:
```yaml
currentStep: implement
spec:
  filePath: {path}
  issueKey: {extracted | unknown}
  issueType: {extracted | unknown}
  title: {extracted | first-H1}
  qualityScore: {extracted | null}
  qualityBucket: {extracted | null}
  failedImportantGates: [{list} | null]
  backendValidationOverride: {true | false | null}
artifacts:
  gitBaseline: {git status output}
```

### Step 2: Implementation & Tests (IMPLEMENT)

**Action**:
1. Follow the implementation rules defined in `.github/skills/implementation-rules/SKILL.md` (Sections 1–3: Pre-Implementation Validation, Controlled Implementation, Verification & Definition of Done).
   > **⚠️ SYNC WARNING**: The skill file owns the canonical implementation rules. Do not duplicate or override them here — always defer to that skill.
   - **Read both artifacts**: Use `spec.filePath` (resolved in Step 1 via `SPEC-{JIRA_KEY}*.md` glob) and `docs/specs/{JIRA_KEY}/CONTEXT-{JIRA_KEY}.md`. Both must be read before writing any code. The SPEC's Implementation Plan links to specific sections in the CONTEXT via Markdown anchors — follow those links.
   - Validate implementation plan against existing codebase
   - Implement all changes; maintain a running list of every created/modified file
   - Generate or update unit tests to achieve 100% coverage
   - Run tests to confirm all pass

2. Record every created/modified file in `artifacts.changedFiles`. This list must NOT include the spec file itself or any `docs/specs/` files.

3. Update workflow state: `currentStep: review`

**State Update**:
```yaml
currentStep: review
artifacts:
  changedFiles: [{list of source, test, and config files}]
```

**Blocking Condition**: Do NOT proceed to REVIEW unless tests pass and 100% coverage is confirmed.

### Step 3: Local Implementation Review (REVIEW)

**Action**:
1. Invoke the Angular Reviewer as a subagent on the local changeset (not a PR diff). MUST pass the list of changed files explicitly:

```typescript
const reviewResult = await runSubagent({
  agentName: "Angular Reviewer",
  description: "Local Implementation Review",
  prompt: `Review the following locally changed files for Nx boundary violations,
           Angular 21+ pattern compliance (standalone, modern control flow,
           signals, takeUntilDestroyed, readonly fields), security issues,
           and test adequacy.

           This is a LOCAL changeset review — not a PR diff. Read each file directly.

           Changed files:
           ${workflowState.artifacts.changedFiles.join('\n')}

           Apply .github/skills/nx-patterns/SKILL.md and
           .github/instructions/security.instructions.md.
           Return: risk rating (Low/Moderate/High/Critical), findings by severity,
           and required fixes.`
});
```

2. If the reviewer returns High or Critical risk: PAUSE and present findings to the user with a prompt: "Review found {risk} issues. Fix before commit? (fix/skip)"
   - If "fix": return to IMPLEMENT with reviewer feedback; increment `reviewIterations`; max 2 cycles
   - If "skip": proceed with warning recorded in state

3. **Spec Accuracy Check** (if `spec.issueKey` is known):
   - Extract the predicted file list from the SPEC's **Implementation Plan section** — collect every file path that appears in the phase steps (e.g., `libs/shared/estimating/grid-views/data-access/src/lib/+state/grid-views.effects.ts`). Also check the Technical Context's `## Data Layer Changes`, `## Component Changes`, and `## Component Impacted` sections for additional predicted paths.
   - Compare `artifacts.changedFiles` against this combined predicted file list.
   - Report divergences to the user (non-blocking):
     - Modified but not in spec: files changed during implementation that the spec did not predict
     - In spec but not modified: files the spec listed but that were not touched
   - Record divergence summary in `artifacts.specAccuracySignal`

4. Update workflow state: `currentStep: commit`

**State Update**:
```yaml
currentStep: commit
review:
  riskRating: Low | Moderate | High | Critical
  reviewIterations: {0-2}
  findings: {summary}
  userDecision: fix | skip | null
artifacts:
  specAccuracySignal:
    modifiedNotInSpec: [{file paths}]
    inSpecNotModified: [{file paths}]
```

### Step 4: Commit (COMMIT)

**Action**:
1. Present the final file list to the user and **WAIT for explicit confirmation**:

```
✅ Implementation Review: {riskRating}
{if specAccuracySignal has entries}
⚠️ Spec Accuracy Signal:
  Modified but not in spec: {list}
  In spec but not modified: {list}

Ready to commit. Please review the files to be staged:

{list every file from artifacts.changedFiles, cross-checked against git status}
(Files already dirty before this session are excluded per git baseline snapshot.)

Type "commit" to proceed or "skip" to defer.
```

2. If user confirms with "commit": Invoke Git Operator with:
   - `jiraKey`: `spec.issueKey`
   - `issueType`: `spec.issueType`
   - `files`: `artifacts.changedFiles` (filtered against `artifacts.gitBaseline`)
   - `specTitle`: `spec.title`
   - `pushPolicy`: `confirm`

3. If `artifacts.specAccuracySignal` has any entries and `spec.issueKey` is known, append a row to `docs/specs/METRICS.md`:
   ```
   | {date} | {issueKey} | {issueType} | accuracy | — | — | {qualityScore | N/A} | modified-not-in-spec: {count}; in-spec-not-modified: {count} |
   ```
   Create `docs/specs/METRICS.md` with standard header if it does not exist (see `/accept-spec` for header format).

4. **Implementation Retrospective**: If `spec.issueKey` is known, append a `## Implementation Retrospective` section to the Spec file:
   ```markdown
   ## Implementation Retrospective

   **Committed**: {ISO-8601 date}
   **Branch**: {branchName}
   **Commit**: {commitHash}

   ### Spec Accuracy
   | Category | Files |
   |----------|-------|
   | Modified and in spec | {count matching} |
   | Modified but NOT in spec | {list or "none"} |
   | In spec but NOT modified | {list or "none"} |

   ### Notes
   {If divergences exist}: Review divergences above — consider updating the spec or filing a follow-up ticket.
   {If no divergences}: Implementation matched the spec plan.
   ```
   If the spec file cannot be written, log a warning and continue — do NOT fail the workflow.

5. Update workflow state: `currentStep: complete`

### Step 5: Complete Workflow (COMPLETE)

**Output Format**:
```markdown
✅ Implementation Complete

**Ticket**: {issueKey}
**Spec**: {specFilePath}
**Quality**: {qualityScore}/100 ({qualityBucket})
**Review**: {riskRating}
**Files changed**: {count}
**Branch**: {branchName}
**Commit**: {commitHash}

{if specAccuracySignal has entries}
### Spec Accuracy Signal
Modified but not in spec: {list}
In spec but not modified: {list}
(Consider updating the spec or filing a follow-up ticket if significant.)

### Next Steps
- Record developer feedback: `/feedback-spec {issueKey} --accuracy <accurate|partially-accurate|inaccurate>`
```

---

## Error Handling

See `.github/skills/specs-error-handling/SKILL.md` for standard error patterns.

| Error Type | Action |
|------------|--------|
| Spec file not found | HARD STOP: verify path |
| Tests fail | Stay in IMPLEMENT: fix before proceeding to REVIEW |
| Coverage threshold not met | Stay in IMPLEMENT: add tests before proceeding |
| Reviewer returns Critical | PAUSE: present to user for fix/skip decision |
| Git Operator fails | Return error with remediation steps |

---

## Workflow State Schema

```yaml
---
workflowId: impl-{JIRA_KEY}-{timestamp}
workflowType: implementation
currentStep: preflight | implement | review | commit | complete
previousStep: {completed-step | null}
startedAt: {ISO-8601}
updatedAt: {ISO-8601}

spec:
  filePath: {path}
  issueKey: {key | unknown}
  issueType: Story | Task | Bug | Epic | Spike | unknown
  title: {string}
  qualityScore: {0-100 | null}
  qualityBucket: proceed | iterate | abort | null
  failedImportantGates: [{gate-names} | null]
  backendValidationOverride: true | false | null

artifacts:
  gitBaseline: {git status --porcelain output}
  changedFiles: [{file-paths}]
  specAccuracySignal:
    modifiedNotInSpec: [{file-paths}]
    inSpecNotModified: [{file-paths}]

review:
  riskRating: Low | Moderate | High | Critical | null
  reviewIterations: {0-2}
  findings: {summary | null}
  userDecision: fix | skip | null

errors:
  hasErrors: true | false
  errorType: null | hard-stop | recoverable | validation-failure
  errorMessage: {message | null}
---
```

---

## Workflow Flags

No flags. Provide either an attached spec file or a Jira key (e.g. `HON-123`) to identify the spec.

---

## Jira Operations Policy

**READ implications only**: This orchestrator reads `issueKey` and `issueType` from the spec frontmatter. It does NOT interact with Jira MCP tools directly.

**Prohibited**:
- ❌ Post Jira comments
- ❌ Transition issue status
- ❌ Update Jira fields

---

## Workspace Policy References

- `.github/skills/implementation-rules/SKILL.md` — canonical implementation rules (single source of truth)
- `.github/instructions/testing.instructions.md` — test conventions (100% coverage)
- `.github/skills/nx-patterns/SKILL.md` — Nx layer boundaries
- `.github/instructions/security.instructions.md` — security rules
- `.github/skills/specs-error-handling/SKILL.md` — error taxonomy
- `.github/agents/git-operator.agent.md` — commit invocation contract
