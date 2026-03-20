# GitHub Copilot Configuration & Automation

Central hub for AI-assisted development workflows, code templates, workspace standards, and automated agents for the MEP Workspace monorepo.

## Overview

This directory contains:

- **Configuration files** for GitHub Copilot and AI-assisted development
- **Instruction files** documenting workspace patterns, security practices, and automation workflows
- **Agent configurations** for specialized AI tasks (Specs generation, code review, requirement analysis, backend discovery)
- **Prompts and templates** for Specs, reviews, and Angular/Nx code snippets

## Directory Structure

```text
.github/
├── README.md                                         # This file
├── copilot-instructions.md                           # Main Copilot config & command mappings
├── agents/                                           # Specialized AI agent definitions
│   ├── angular-reviewer.agent.md                     # Automated PR review & quality checks
│   ├── backend-service-discovery.agent.md            # Automates Swagger/OpenAPI extraction
│   ├── git-operator.agent.md                         # Manage branches, commits, and pushes
│   ├── jira-analyst.agent.md                         # Extract requirements from Jira tickets
│   ├── specs-writer.agent.md                         # Generate Story/Epic/Spike Specs (polymorphic)
│   ├── tech-researcher.agent.md                      # Analyze codebase & plan implementation (polymorphic)
│   └── specs-workflow-orchestrator.agent.md          # Orchestrate end-to-end Specs generation
├── instructions/                                     # Documented workflows & standards
│   ├── nx.instructions.md                            # Nx tooling guidance (MCP, generators, tasks)
│   ├── security.instructions.md                      # Security practices & threat patterns
│   └── workspace-context.instructions.md             # Workspace structure & naming conventions
├── prompts/                                          # Entry prompts and code templates
│   ├── create-specs.prompt.md                        # AI-powered Specs generation workflow
│   ├── fix-pr.prompt.md                              # PR feedback remediation workflow
│   ├── review-pr.prompt.md                           # PR review workflow
│   ├── review-branch-changes.prompt.md               # Branch-level review workflow
│   └── snippet-ts.prompt.md                          # Angular/TypeScript templates
├── skills/                                           # Domain-specific knowledge modules
│   ├── angular-patterns/                             # Angular 21+ patterns & RxJS best practices
│   ├── backend-service-discovery/                    # Auto-discover backend APIs
│   ├── google-docs-extraction/                       # Extract content from Google Docs
│   ├── nx-patterns/                                  # Nx monorepo architecture & layering rules
│   ├── security-practices/                           # Security patterns & threat mitigation
│   ├── specs-backend-validation-gate/                # Backend validation policy
│   ├── specs-error-handling/                         # Standardized error taxonomy
│   ├── specs-generation/                             # Story/Epic/Spike spec sections
│   ├── specs-subagent-invocation/                    # Subagent invocation standards
│   ├── specs-validation/                             # Quality scoring and gates
│   ├── specs-workflow-routing/                       # Canonical ticket->filename routing
│   └── specs-workflow-state-machine/                 # Workflow control-flow and transitions
```

## Key Features

### 🤖 AI-Powered Workflows

| Feature | Command | Purpose |
| --------- | --------- | --------- |
| **Specs Generation** | `/create-specs <JIRA-KEY> [--push] [--create-children] [--dry-run]` | Run multi-agent Jira -> Spec workflow |
| **Code Review** | `/review pr <ID>` | Comprehensive PR review (architecture, security, testing) |
| **PR Auto-Fix** | `/fix pr <ID> [--dry-run] [--skip-tests]` | Analyze PR feedback and apply remediation changes |
| **Branch Review** | `/review branch` | Compare current branch vs develop using branch review prompt |
| **Code Snippets** | `/snippet component` | Generate Angular component template |
| **Snippets** | `/snippet service` | Generate service/facade template |
| **Snippets** | `/snippet test` | Generate test boilerplate |

### 📋 Specialized Agents

- **Jira Analyst**: Extracts requirements from Jira tickets, handles linked issues, processes Google Docs attachments
- **Tech Researcher**: Analyzes codebase, identifies impacts, leverages backend service discovery, invokes Plan Agent
- **Specs Writer** (polymorphic): Generate formal Specs using requirement briefs and technical context
- **Backend Service Discovery Agent**: Automates Swagger/OpenAPI extraction for backend dependencies
- **Git Operator**: Manages feature branch creation, commits, and pushes with safety checks
- **Angular Reviewer**: Validates Spec quality, audits architecture, checks Angular patterns, computes risk scores

## Quick Start

### 1. Generate Specs from a Jira Ticket

```bash
/create-specs HON-123
```

This orchestrated workflow:

- Analyzes Jira requirements
- Routes by issue type (Story/Task/Bug, Epic, Spike)
- Researches codebase impacts
- Runs backend validation gating when required
- Generates comprehensive Spec
- Runs quality validation (reviewer score + quality bucket)
- Commits to a workflow branch (`feature/`, `bugfix/`, `epic/`, `spike/`)
- Prompts before push by default

Common options:

```bash
/create-specs HON-123 --push
/create-specs HON-456 --create-children
/create-specs HON-789 --dry-run
```

Expected artifact files (repo root):

- `BRIEF-<JIRA_KEY>.md`
- `CONTEXT-<JIRA_KEY>.md`
- `SPEC-<JIRA_KEY>-<Plan|Epic|Spike>.md`

See:

- [prompts/create-specs.prompt.md](prompts/create-specs.prompt.md)
- [agents/specs-workflow-orchestrator.agent.md](agents/specs-workflow-orchestrator.agent.md)
- [skills/specs-workflow-routing/SKILL.md](skills/specs-workflow-routing/SKILL.md)
- [skills/specs-validation/SKILL.md](skills/specs-validation/SKILL.md)

### 2. Review a Pull Request

```bash
/review pr 1234
```

Returns structured findings with architecture, security, testing, and risk guidance.

### 3. Fix Pull Request Feedback

```bash
/fix pr 1234
```

Useful flags:

```bash
/fix pr 1234 --dry-run
/fix pr 1234 --skip-tests
```

### 4. Review Current Branch vs `develop`

```bash
/review branch
```

### 5. Generate Code Snippets

```bash
/snippet component
/snippet service
/snippet test
```

## Agent and Prompt Map

### Specs Workflow Agents

- [agents/specs-workflow-orchestrator.agent.md](agents/specs-workflow-orchestrator.agent.md): End-to-end coordinator for requirements -> research -> spec -> quality gate -> git
- [agents/jira-analyst.agent.md](agents/jira-analyst.agent.md): Produces `BRIEF-<JIRA_KEY>.md` with issue metadata and testable requirements
- [agents/tech-researcher.agent.md](agents/tech-researcher.agent.md): Produces `CONTEXT-<JIRA_KEY>.md` with impacted files and implementation guidance
- [agents/specs-writer.agent.md](agents/specs-writer.agent.md): Produces canonical Spec file from brief + technical context
- [agents/angular-reviewer.agent.md](agents/angular-reviewer.agent.md): Quality scoring and review decision bucket (`proceed`/`iterate`/`abort`)
- [agents/git-operator.agent.md](agents/git-operator.agent.md): Branch creation, commit, and push policy handling
- [agents/backend-service-discovery.agent.md](agents/backend-service-discovery.agent.md): Swagger/OpenAPI-backed backend dependency extraction

### User Entry Prompts

- [prompts/create-specs.prompt.md](prompts/create-specs.prompt.md): Entry point for multi-agent Specs workflow
- [prompts/review-pr.prompt.md](prompts/review-pr.prompt.md): Pull request review workflow
- [prompts/fix-pr.prompt.md](prompts/fix-pr.prompt.md): Pull request feedback remediation workflow
- [prompts/review-branch-changes.prompt.md](prompts/review-branch-changes.prompt.md): Branch-vs-`develop` review checklist
- [prompts/snippet-ts.prompt.md](prompts/snippet-ts.prompt.md): Angular/TypeScript snippet templates

## Essential Documentation

### For Development

- **[copilot-instructions.md](copilot-instructions.md)** — Copilot behavior, command mapping, and repository settings
- **[AGENTS.md](../AGENTS.md)** — Daily workflow snapshot and Nx command conventions
- **[skills/nx-patterns/SKILL.md](skills/nx-patterns/SKILL.md)** — Library layering, naming, and dependency boundaries

### For Code Quality & Security

- **[instructions/security.instructions.md](instructions/security.instructions.md)** — Secure coding guardrails for TS/HTML changes
- **[skills/security-practices/SKILL.md](skills/security-practices/SKILL.md)** — Expanded security patterns and implementation guidance
- **[agents/angular-reviewer.agent.md](agents/angular-reviewer.agent.md)** — Review rubric for architecture/security/testing

### For Automation

- **[prompts/create-specs.prompt.md](prompts/create-specs.prompt.md)** — Specs workflow entry point
- **[agents/specs-workflow-orchestrator.agent.md](agents/specs-workflow-orchestrator.agent.md)** — Workflow execution and transition guards
- **[skills/specs-workflow-routing/SKILL.md](skills/specs-workflow-routing/SKILL.md)** — Ticket type to filename mapping and branch semantics
- **[skills/specs-workflow-state-machine/SKILL.md](skills/specs-workflow-state-machine/SKILL.md)** — State transitions and control flow
- **[skills/specs-subagent-invocation/SKILL.md](skills/specs-subagent-invocation/SKILL.md)** — Subagent invocation and error boundaries
- **[skills/specs-backend-validation-gate/SKILL.md](skills/specs-backend-validation-gate/SKILL.md)** — Backend validation gate policy
- **[skills/specs-validation/SKILL.md](skills/specs-validation/SKILL.md)** — Validation and quality scoring policy
- **[skills/specs-error-handling/SKILL.md](skills/specs-error-handling/SKILL.md)** — Standardized error taxonomy and templates

### For Architecture & Standards

- **[instructions/workspace-context.instructions.md](instructions/workspace-context.instructions.md)** — Workspace domains and naming conventions
- **[instructions/nx.instructions.md](instructions/nx.instructions.md)** — Nx MCP and generator/task workflows
- **[prompts/snippet-ts.prompt.md](prompts/snippet-ts.prompt.md)** — Angular snippets for components/services/tests

## Workspace Standards

### Angular 21+ Patterns

- Standalone components
- Modern control flow (`@if`, `@for`, `@switch`, `@defer`)
- Signal-based local state
- NgRx for global state
- `inject()` for dependency injection
- `takeUntilDestroyed()` for subscription management

### Nx Architecture

- **Apps**: Deployable artifacts in `apps/`
- **Libraries**: Organized by domain in `libs/{domain}/{feature}/{type}`
- **Types**: `feature`, `ui`, `data-access`, `util`, `api`
- **Layering**: No circular dependencies; enforce dependency boundaries
- **Tagging**: `domain:*`, `type:*`, `scope:lib`

### Security

- Never hardcode tokens/passwords/secrets
- Prefer template interpolation over unsafe HTML injection
- Use `HttpClientXsrfModule` for CSRF protection on state-changing requests
- Enforce auth guards for protected routes
- Validate/sanitize user input and avoid `bypassSecurityTrust*` unless documented

## Common Tasks

### Starting Development

```bash
npm ci --legacy-peer-deps
npx nx serve <app>
```

### Pre-Review Checks

```bash
npx nx format:write
npx nx lint <project>
npx nx affected --target=test
```

### Workflow Automation

```bash
/create-specs HON-123
/review pr 1234
/fix pr 1234
/review branch
```

## Resources & References

| Topic | File |
| ------- | ------ |
| Copilot Commands | [copilot-instructions.md](copilot-instructions.md) |
| Daily Workflow | [AGENTS.md](../AGENTS.md) |
| Nx Conventions | [skills/nx-patterns/SKILL.md](skills/nx-patterns/SKILL.md) |
| Security Practices | [instructions/security.instructions.md](instructions/security.instructions.md) |
| Specs Workflow Entry | [prompts/create-specs.prompt.md](prompts/create-specs.prompt.md) |
| PR Review Prompt | [prompts/review-pr.prompt.md](prompts/review-pr.prompt.md) |
| PR Fix Prompt | [prompts/fix-pr.prompt.md](prompts/fix-pr.prompt.md) |
| Branch Review Prompt | [prompts/review-branch-changes.prompt.md](prompts/review-branch-changes.prompt.md) |
| Code Templates | [prompts/snippet-ts.prompt.md](prompts/snippet-ts.prompt.md) |
| Agent Personas | [agents/](agents) |

## Version Information

| Component | Version |
| ---------- | --------- |
| **Angular** | 21.1.6 |
| **Nx** | 22.3.3 |
| **RxJS** | 7.8+ |
| **TypeScript** | Latest stable |
| **Node.js** | Per `.nvmrc` |

## Support & Contributions

For questions or updates to this documentation:

1. Review the relevant instruction file or agent documentation
2. Check [AGENTS.md](../AGENTS.md) for workflow guidance
3. Reference [copilot-instructions.md](copilot-instructions.md) for configuration details

---

**Last Updated**: March 2026
**Maintainer**: MEP Workspace Team
