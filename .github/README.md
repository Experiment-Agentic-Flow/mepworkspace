# GitHub Copilot Configuration & Automation

Central hub for AI-assisted development workflows, code templates, workspace standards, and automated agents for the MEP Workspace monorepo.

## Directory Structure

```text
.github/
├── README.md                                         # This file
├── copilot-instructions.md                           # Main Copilot config (Versions, Naming, Paths)
├── agents/                                           # Specialized AI agent definitions (16 harness agents + 5 Playwright — update when adding agent files)
├── instructions/                                     # Scoped coding standards & guardrails
│   ├── security.instructions.md                      # Security practices (scoped to .ts/.html)
│   ├── testing.instructions.md                       # Prohibited rules & 100% coverage mandate (full conventions in skills/unit-testing/SKILL.md)
│   ├── spec-companion.instructions.md                # New/changed production classes must have a co-located *.spec.ts (scoped to **/*.ts)
│   └── fabui.instructions.md                         # FabUI app/lib rules (scoped to apps/fabui, libs/fabui)
├── prompts/                                          # Entry prompts / slash commands (17 commands — update when adding prompt files)
└── skills/                                           # Domain-specific knowledge modules (31 skills — update when adding skill folders)
```

## 🤖 AI-Powered Workflows

| Feature                    | Command                                                   | Purpose                                                                                                                                                                                                 |
| -------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Impact Map**             | `/create-impact-map <JIRA-EPIC-KEY>`                      | Generate architecture impact map from Jira Epic requirements and child issues                                                                                                                           |
| **HLD + ADRs**             | `/create-high-level-design <JIRA-EPIC-KEY>`               | Produce high-level design and ADRs aligned to the existing impact map                                                                                                                                   |
| **Specs Gen**              | `/create-specs <JIRA-KEY> [--review-context]`             | Run multi-agent Jira → Spec workflow; `--review-context` triggers a full context refresh or targeted revision of an existing spec                                                                       |
| **Unit Tests**             | `/create-unit-tests [base-branch]`                        | Generate/update/delete unit tests from branch changes and validate via Nx tests                                                                                                                         |
| **Implementation**         | `/start-implementation [JIRA_KEY]`                        | Orchestrate PREFLIGHT → IMPLEMENT → REVIEW → COMMIT from a validated Spec document; surfaces relevant lessons from the lessons system at PREFLIGHT and captures new lessons after confirmed corrections |
| **Accept Spec**            | `/accept-spec <JIRA_KEY>`                                 | Mark a validated Spec as accepted; logs signal to `docs/specs/METRICS.md`                                                                                                                               |
| **Reject Spec**            | `/reject-spec <JIRA_KEY> --reason <code> [--section <N>]` | Mark a Spec as rejected with categorized reason and optional section pin; logs to METRICS.md                                                                                                            |
| **Feedback Spec**          | `/feedback-spec <JIRA_KEY> --accuracy <level>`            | Record developer implementation feedback (accurate/partially-accurate/inaccurate); logs to METRICS.md                                                                                                   |
| **Harness Health**         | `/review-harness-health`                                  | Analyze accept/reject/feedback metrics and propose workflow guide improvements                                                                                                                          |
| **Review**                 | `/review pr <ID>`                                         | Comprehensive PR review via Bitbucket eTools MCP                                                                                                                                                        |
| **Auto-Fix**               | `/fix pr <ID>`                                            | Analyze PR feedback and apply fixes                                                                                                                                                                     |
| **Branch**                 | `/review branch`                                          | Compare current branch vs develop                                                                                                                                                                       |
| **Playwright Self-Review** | `/playwright-review [base-branch]`                        | Pre-commit hygiene audit for local Playwright changes before opening a PR                                                                                                                               |
| **Playwright PR Review**   | `/playwright-pr-review <branch-or-PR-ID>`                 | Architectural review of a Playwright automation PR — scores compliance and flags design violations                                                                                                      |
| **Snippets**               | `/snippet [component\|service\|test]`                     | Generate Angular code templates                                                                                                                                                                         |
| **Story Test Cases**       | `/story-testcase <JIRA-KEY>`                              | Generate Zephyr-compatible QA test cases for a story — full run (generate → review → save → ask before Jira)                                                                                            |
| **Epic Test Cases**        | `/epic-testcase <JIRA-KEY>`                               | Generate QA test cases for all stories in an epic — opens mode menu (A/B/C/D/F/H/X)                                                                                                                     |
| **Epic All Tests**         | `/epic-all <JIRA-KEY>`                                    | Generate QA test cases for all stories in an epic — Mode A: per-story files + consolidated + preprod suite                                                                                              |

## Agents

### User-invocable agents

These agents can be called directly in Copilot Chat or via a slash command prompt.

| Agent                                    | Entry Command                                    | Purpose                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ---------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Angular Reviewer**                     | `/review pr <ID>` or `/review branch`            | Review Angular 21+/Nx changes for architecture, security, performance, and tests                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| **Playwright Local Auditor**             | `/playwright-review [base-branch]`               | Pre-commit hygiene audit — catches debug traces, async mistakes, and secret exposure before a PR is opened                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **Playwright PR Gatekeeper**             | `/playwright-pr-review <branch-or-PR-ID>`        | Architectural PR review — scores Page Object Model, isolation, DRY, selector quality, and CI stability                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| **Git Operator**                         | (invoked by orchestrators)                       | Safely manage branch creation, commits, and pushes for agent-generated files                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **Implementation Workflow Orchestrator** | `/start-implementation [JIRA_KEY]`               | Orchestrates PREFLIGHT → IMPLEMENT → REVIEW → COMMIT pipeline from a Spec document                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| **Jira Analyst**                         | (first step of `/create-specs`)                  | Produces a concise, verifiable Requirement Brief from a Jira ticket                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| **Specs Workflow Orchestrator**          | `/create-specs <JIRA_KEY>`                       | Orchestrates the full Jira → Spec multi-agent pipeline                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| **Unit Test Generator**                  | `/create-unit-tests [base-branch]`               | Generates or updates unit tests from branch diff using local project conventions                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| **Manual TestCase Generator**            | `/story-testcase`, `/epic-testcase`, `/epic-all` | Generates Zephyr-compatible QA test cases for Jira stories or epics; 8-column schema (Status + Priority, no Teardown); auto-assigns Priority (High/Normal/Low); preprod suite includes E2E Automation Workflow sheet; two-agent pipeline with Manual TestCase Reviewer; saves `.md` + `_zephyr.csv` by default (add `--excel` for Excel); epic mode asks Jira intent once for all stories; user-gated Jira write-back; validates key format (`PROJECT-NNNN`, auto-uppercased) and Jira issue type (story vs epic) before fetching; rejects wrong types with clear error messages; scoped to documented workflow only (no over-engineering) |

### Subagents (orchestrated only)

These agents are invoked automatically by orchestrators and are not meant to be called directly.

| Agent                         | Invoked by                  | Purpose                                                                                                                                                                 |
| ----------------------------- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Backend Service Discovery** | Tech Researcher agents      | Discovers backend API Swagger specs, DTOs, and auth requirements                                                                                                        |
| **Manual TestCase Reviewer**  | Manual TestCase Generator   | Strict QA auditor — loads 19 binary rules from the manual-testcase-reviewer skill (A1–E3, +C5 Status, +C6 Priority); returns PASS or numbered defect list; max 3 rounds |
| **Spec Reviewer**             | Specs Workflow Orchestrator | Quality-gates a Spec document against the Technical Context                                                                                                             |
| **Specs Writer (Story)**      | Specs Workflow Orchestrator | Generates Spec documents for Story, Task, and Bug issue types                                                                                                           |
| **Specs Writer (Epic)**       | Specs Workflow Orchestrator | Generates Spec documents for Epic issue types (Milestones, child ticket breakdown)                                                                                      |
| **Specs Writer (Spike)**      | Specs Workflow Orchestrator | Generates Spec documents for Spike issue types (Experiment Plan, Timebox)                                                                                               |
| **Tech Researcher (Story)**   | Specs Workflow Orchestrator | Codebase research for Story/Task/Bug tickets, including root cause analysis                                                                                             |
| **Tech Researcher (Epic)**    | Specs Workflow Orchestrator | Codebase research for Epic tickets (milestone planning, cross-team coordination)                                                                                        |
| **Tech Researcher (Spike)**   | Specs Workflow Orchestrator | Codebase research for Spike tickets (experiment design, success criteria)                                                                                               |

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
- [implementation-rules](skills/implementation-rules/) — Canonical pre-implementation validation and definition of done

### Specs Workflow

- [specs-workflow-state-machine](skills/specs-workflow-state-machine/) — State transitions and control flow
- [specs-workflow-routing](skills/specs-workflow-routing/) — Routing matrix, filename mapping, artifact naming
- [specs-complexity-assessment](skills/specs-complexity-assessment/) — Two-stage complexity classifier (BRIEF signals → project.json escalation) producing minimal/standard/comprehensive depth
- [specs-ambiguity-detection](skills/specs-ambiguity-detection/) — Assumption registry schema, blocking/non-blocking behavior matrix, and pre/post-analysis checklists
- [specs-validation](skills/specs-validation/) — Quality gates and scoring rules
- [specs-quality-review](skills/specs-quality-review/) — Gate scoring formula and output format
- [specs-error-handling](skills/specs-error-handling/) — Error taxonomy and escalation patterns
- [specs-subagent-invocation](skills/specs-subagent-invocation/) — Subagent invocation patterns
- [specs-backend-validation-gate](skills/specs-backend-validation-gate/) — Backend validation gate before Spec generation
- [specs-generation-story](skills/specs-generation-story/) — Section templates for Story/Task/Bug Specs
- [specs-generation-epic](skills/specs-generation-epic/) — Section templates for Epic Specs
- [specs-generation-spike](skills/specs-generation-spike/) — Section templates for Spike Specs
- [backend-service-discovery](skills/backend-service-discovery/) — Swagger/OpenAPI discovery and DTO extraction

### Architecture & Diagrams

- [adr](skills/adr/) — Architecture Decision Record creation
- [c4-diagrams](skills/c4-diagrams/) — C4 model diagram generation
- [mermaid](skills/mermaid/) — Mermaid diagram generation from architecture docs; includes pre-write validation (bracket closure, arrow syntax, subgraph closure, complexity fallback)
- [angular-review-output](skills/angular-review-output/) — Mandatory output template for review reports
- [google-docs-extraction](skills/google-docs-extraction/) — Extract content from Google Docs via Jira ticket references

### Manual TestCase

- [manual-testcase-generator](skills/manual-testcase-generator/) — Writer persona, 8-column schema (Status + Priority, no Teardown), Priority assignment logic (High/Normal/Low), self-validation checklist, Zephyr CSV structure, Excel methods (HTML single-sheet and SpreadsheetML multi-sheet), E2E Automation Workflow sheet, output file spec, sibling context limits, and review iteration protocol
- [manual-testcase-reviewer](skills/manual-testcase-reviewer/) — 19 binary pass/fail rules (A1–E3, +C5, +C6): table structure, naming convention, Zephyr multi-row format, content quality, and coverage checks; single source of truth for the Manual TestCase Reviewer agent

## Essential Documentation

- **[copilot-instructions.md](copilot-instructions.md)** — Core tech stack versions, workspace structure, and naming conventions.
- **[AGENTS.md](../AGENTS.md)** — Nx command conventions, MCP tooling instructions, and daily workflow.
- **[instructions/security.instructions.md](instructions/security.instructions.md)** — Secure coding guardrails for TS/HTML changes.
- **[skills/unit-testing/SKILL.md](skills/unit-testing/SKILL.md)** — Jest conventions, mock lifecycle, AAA structure, artifact expectations, and 100% coverage mandate.
- **[prompts/create-impact-map.prompt.md](prompts/create-impact-map.prompt.md)** — Architecture impact-map generation from Jira Epics.
- **[prompts/create-high-level-design.prompt.md](prompts/create-high-level-design.prompt.md)** — High-level design and ADR generation aligned with impact maps.
- **[prompts/create-specs.prompt.md](prompts/create-specs.prompt.md)** — Specs workflow entry point.
- **[prompts/create-unit-tests.prompt.md](prompts/create-unit-tests.prompt.md)** — Unit-test generation flow for branch deltas.
- **[prompts/start-implementation.prompt.md](prompts/start-implementation.prompt.md)** — Implementation workflow entry point.
- **[prompts/accept-spec.prompt.md](prompts/accept-spec.prompt.md)** — Accept a Spec and log to METRICS.md.
- **[prompts/reject-spec.prompt.md](prompts/reject-spec.prompt.md)** — Reject a Spec with a categorized reason.
- **[prompts/feedback-spec.prompt.md](prompts/feedback-spec.prompt.md)** — Record developer implementation feedback; logs to METRICS.md.
- **[prompts/review-harness-health.prompt.md](prompts/review-harness-health.prompt.md)** — Analyze spec quality metrics and propose improvements.
- **[prompts/story-testcase.prompt.md](prompts/story-testcase.prompt.md)** — Manual TestCase Generator: generate QA test cases for a Jira story (full run).
- **[prompts/epic-testcase.prompt.md](prompts/epic-testcase.prompt.md)** — Manual TestCase Generator: generate QA test cases for all stories in an epic (mode menu).
- **[prompts/epic-all.prompt.md](prompts/epic-all.prompt.md)** — Manual TestCase Generator: generate QA test cases for all stories in an epic — Mode A (all stories + consolidated + preprod).

---

**Last Updated**: July 2026
**Maintainer**: MEP Workspace Team
