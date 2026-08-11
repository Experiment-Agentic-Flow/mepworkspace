# GitHub Copilot Configuration & Automation

Central hub for AI-assisted development workflows, code templates, workspace standards, and automated agents for the MEP Workspace monorepo.

## Directory Structure

```text
.github/
├── README.md                                         # This file
├── copilot-instructions.md                           # Main Copilot config (Versions, Naming, Paths)
├── agents/                                           # Specialized AI agent definitions (4 harness agents + 5 Playwright — update when adding agent files)
├── instructions/                                     # Scoped coding standards & guardrails
│   ├── security.instructions.md                      # Security practices (scoped to .ts/.html)
│   ├── testing.instructions.md                       # Prohibited rules & 100% coverage mandate (full conventions in skills/unit-testing/SKILL.md)
│   ├── spec-companion.instructions.md                # New/changed production classes must have a co-located *.spec.ts (scoped to **/*.ts)
│   └── fabui.instructions.md                         # FabUI app/lib rules (scoped to apps/fabui, libs/fabui)
├── prompts/                                          # Entry prompts / slash commands (11 commands — update when adding prompt files)
└── skills/                                           # Domain-specific knowledge modules (9 skills — update when adding skill folders)
```

## 🤖 AI-Powered Workflows

| Feature                    | Command                                   | Purpose                                                                                                      |
| -------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| **Unit Tests**             | `/create-unit-tests [base-branch]`        | Generate/update/delete unit tests from branch changes and validate via Nx tests                              |
| **Review**                 | `/review pr <ID>`                         | Comprehensive PR review via Bitbucket eTools MCP                                                             |
| **Auto-Fix**               | `/fix pr <ID>`                            | Analyze PR feedback and apply fixes                                                                          |
| **Branch**                 | `/review branch`                          | Compare current branch vs develop                                                                            |
| **Playwright Self-Review** | `/playwright-review [base-branch]`        | Pre-commit hygiene audit for local Playwright changes before opening a PR                                    |
| **Playwright PR Review**   | `/playwright-pr-review <branch-or-PR-ID>` | Architectural review of a Playwright automation PR — scores compliance and flags design violations           |
| **Snippets**               | `/snippet [component\|service\|test]`     | Generate Angular code templates                                                                              |
| **Story Test Cases**       | `/story-testcase <JIRA-KEY>`              | Generate Zephyr-compatible QA test cases for a story — full run (generate → review → save → ask before Jira) |
| **Epic Test Cases**        | `/epic-testcase <JIRA-KEY>`               | Generate QA test cases for all stories in an epic — opens mode menu (A/B/C/D/F/H/X)                          |
| **Epic All Tests**         | `/epic-all <JIRA-KEY>`                    | Generate QA test cases for all stories in an epic — Mode A: per-story files + consolidated + preprod suite   |

## Agents

### User-invocable agents

These agents can be called directly in Copilot Chat or via a slash command prompt.

| Agent                         | Entry Command                                          | Purpose                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ----------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Angular Reviewer**          | `/review pr <ID>`, `/fix pr <ID>`, or `/review branch` | Review Angular 21+/Nx changes for architecture, security, performance, and tests                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| **Playwright Local Auditor**  | `/playwright-review [base-branch]`                     | Pre-commit hygiene audit — catches debug traces, async mistakes, and secret exposure before a PR is opened                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **Playwright PR Gatekeeper**  | `/playwright-pr-review <branch-or-PR-ID>`              | Architectural PR review — scores Page Object Model, isolation, DRY, selector quality, and CI stability                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| **Unit Test Generator**       | `/create-unit-tests [base-branch]`                     | Generates or updates unit tests from branch diff using local project conventions                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| **Manual TestCase Generator** | `/story-testcase`, `/epic-testcase`, `/epic-all`       | Generates Zephyr-compatible QA test cases for Jira stories or epics; 8-column schema (Status + Priority, no Teardown); auto-assigns Priority (High/Normal/Low); preprod suite includes E2E Automation Workflow sheet; two-agent pipeline with Manual TestCase Reviewer; saves `.md` + `_zephyr.csv` by default (add `--excel` for Excel); epic mode asks Jira intent once for all stories; user-gated Jira write-back; validates key format (`PROJECT-NNNN`, auto-uppercased) and Jira issue type (story vs epic) before fetching; rejects wrong types with clear error messages; scoped to documented workflow only (no over-engineering) |

### Subagents (orchestrated only)

These agents are invoked automatically by orchestrators and are not meant to be called directly.

| Agent                        | Invoked by                | Purpose                                                                                                                                                                 |
| ---------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Manual TestCase Reviewer** | Manual TestCase Generator | Strict QA auditor — loads 19 binary rules from the manual-testcase-reviewer skill (A1–E3, +C5 Status, +C6 Priority); returns PASS or numbered defect list; max 3 rounds |

## Instructions

Instruction files apply coding standards automatically to matching files via `applyTo` patterns.

| File                                                                              | Scope                            | Purpose                                                                                                                    |
| --------------------------------------------------------------------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **[security.instructions.md](instructions/security.instructions.md)**             | `**/*.ts`, `**/*.html`           | XSS/CSRF prevention, `bypassSecurityTrust*` prohibition, `takeUntilDestroyed()` mandate                                    |
| **[testing.instructions.md](instructions/testing.instructions.md)**               | `**/*.spec.ts`                   | Prohibited rules & 100% coverage mandate. Full conventions in [skills/unit-testing/SKILL.md](skills/unit-testing/SKILL.md) |
| **[spec-companion.instructions.md](instructions/spec-companion.instructions.md)** | `**/*.ts`                        | Companion-spec mandate — new/changed production classes must create/update their co-located `*.spec.ts` in the same change |
| **[fabui.instructions.md](instructions/fabui.instructions.md)**                   | `apps/fabui/**`, `libs/fabui/**` | FabUI-specific component, service, and state rules                                                                         |

## Skills

Skills are domain knowledge modules loaded on demand by agents.

### Angular & Nx

- [angular-patterns](skills/angular-patterns/) — Standalone components, signals, RxJS, and DI patterns
- [nx-patterns](skills/nx-patterns/) — Library layering, boundary rules, and generator strategy
- [security-practices](skills/security-practices/) — XSS, CSRF, token handling, and auth guard patterns

### Architecture & Diagrams

- [angular-review-output](skills/angular-review-output/) — Mandatory output template for review reports

### Manual TestCase

- [manual-testcase-generator](skills/manual-testcase-generator/) — Writer persona, 8-column schema (Status + Priority, no Teardown), Priority assignment logic (High/Normal/Low), self-validation checklist, Zephyr CSV structure, Excel methods (HTML single-sheet and SpreadsheetML multi-sheet), E2E Automation Workflow sheet, output file spec, sibling context limits, and review iteration protocol
- [manual-testcase-reviewer](skills/manual-testcase-reviewer/) — 19 binary pass/fail rules (A1–E3, +C5, +C6): table structure, naming convention, Zephyr multi-row format, content quality, and coverage checks; single source of truth for the Manual TestCase Reviewer agent

## Essential Documentation

- **[copilot-instructions.md](copilot-instructions.md)** — Core tech stack versions, workspace structure, and naming conventions.
- **[AGENTS.md](../AGENTS.md)** — Nx command conventions, MCP tooling instructions, and daily workflow.
- **[instructions/security.instructions.md](instructions/security.instructions.md)** — Secure coding guardrails for TS/HTML changes.
- **[skills/unit-testing/SKILL.md](skills/unit-testing/SKILL.md)** — Jest conventions, mock lifecycle, AAA structure, artifact expectations, and 100% coverage mandate.
- **[prompts/create-unit-tests.prompt.md](prompts/create-unit-tests.prompt.md)** — Unit-test generation flow for branch deltas.
- **[prompts/story-testcase.prompt.md](prompts/story-testcase.prompt.md)** — Manual TestCase Generator: generate QA test cases for a Jira story (full run).
- **[prompts/epic-testcase.prompt.md](prompts/epic-testcase.prompt.md)** — Manual TestCase Generator: generate QA test cases for all stories in an epic (mode menu).
- **[prompts/epic-all.prompt.md](prompts/epic-all.prompt.md)** — Manual TestCase Generator: generate QA test cases for all stories in an epic — Mode A (all stories + consolidated + preprod).

---

**Last Updated**: July 2026
**Maintainer**: MEP Workspace Team
