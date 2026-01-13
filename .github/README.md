# GitHub Copilot Configuration & Automation

Central hub for AI-assisted development workflows, code templates, workspace standards, and automated agents for the MEP Workspace monorepo.

## Overview

This directory contains:

- **Configuration files** for GitHub Copilot and AI-assisted development
- **Instruction files** documenting workspace patterns, security practices, and automation workflows
- **Agent configurations** for specialized AI tasks (PRD generation, code review, requirement analysis)
- **Code templates and snippets** for consistent Angular/Nx patterns

## Directory Structure

```text
.github/
├── README.md                              # This file
├── copilot-instructions.md                # Main Copilot config & command mappings
├── AGENTS.md                              # Daily workflow reference
├── agents/                                # Specialized AI agent definitions
│   ├── jira-analyst.agent.md             # Extract requirements from Jira tickets
│   ├── tech-researcher.agent.md          # Analyze codebase & plan implementation
│   ├── tech-researcher-epic.agent.md     # Epic-specific technical research
│   ├── tech-researcher-spike.agent.md    # Spike-specific research agent
│   ├── prd-writer.agent.md               # Generate Story/Task PRDs
│   ├── prd-writer-epic.agent.md          # Generate Epic PRDs with milestones
│   ├── prd-writer-spike.agent.md         # Generate Spike research documents
│   ├── git-operator.agent.md             # Manage branches, commits, and pushes
│   └── angular-reviewer.agent.md         # Automated PR review & quality checks
├── instructions/                          # Documented workflows & standards
│   ├── create-prd.instructions.md        # AI-powered PRD generation workflow
│   ├── nx.instructions.md                # Nx architecture, layering, conventions
│   ├── security.instructions.md          # Security practices & threat patterns
│   └── workspace-context.instructions.md # Workspace structure & naming conventions
├── prompts/                               # Code templates & snippets
│   └── snippet-ts.prompt.md              # Angular/TypeScript templates
└── skills/                                # Domain-specific knowledge modules
    ├── backend-service-discovery/        # Auto-discover backend APIs
    └── google-docs-extraction/           # Extract content from Google Docs
```

## Key Features

### 🤖 AI-Powered Workflows

| Feature | Command | Purpose |
| --------- | --------- | --------- |
| **PRD Generation** | `/create-prd <JIRA-KEY>` | Convert Jira ticket → implementation-ready PRD |
| **Code Review** | `/review pr <ID>` | Comprehensive PR review (architecture, security, testing) |
| **Code Snippets** | `/snippet component` | Generate Angular component template |
| **Snippets** | `/snippet service` | Generate service/facade template |
| **Snippets** | `/snippet test` | Generate test boilerplate |

### 📋 Specialized Agents

- **Jira Analyst**: Extracts requirements from Jira tickets, handles linked issues, processes Google Docs attachments
- **Tech Researcher**: Analyzes codebase, identifies impacts, leverages backend service discovery, invokes Plan Agent
- **PRD Writers** (Standard/Epic/Spike): Generate formal PRDs using requirement briefs and technical context
- **Git Operator**: Manages feature branch creation, commits, and pushes with safety checks
- **Angular Reviewer**: Validates PRD quality, audits architecture, checks Angular patterns, computes risk scores

## Quick Start

### 1. Generate a PRD from a Jira Ticket

```bash
/create-prd HON-123
```

This fully automated workflow:

- Analyzes Jira requirements
- Researches codebase impacts
- Generates comprehensive PRD
- Validates quality
- Creates feature branch with local commit
- Prompts for branch push confirmation

Use `--push` flag to auto-push:

```bash
/create-prd HON-123 --push
```

### 2. Review a Pull Request

```bash
/review pr 1234
```

Returns structured review with:

- Risk matrix (architecture, security, testing, performance)
- Detailed findings with severity levels
- Suggested patches for automated fixes
- Risk score and merge readiness

### 3. Generate Code Snippets

```bash
/snippet component    # Angular component
/snippet service      # Service with proper DI
/snippet test         # Test boilerplate
```

## Essential Documentation

### For Development

- **[copilot-instructions.md](copilot-instructions.md)** — Complete Copilot configuration, command reference, PR review workflow
- **[AGENTS.md](../AGENTS.md)** — Daily workflow snapshot, Nx conventions at a glance
- **[instructions/nx.instructions.md](instructions/nx.instructions.md)** — Library layering, domain patterns, dependency rules

### For Code Quality & Security

- **[instructions/security.instructions.md](instructions/security.instructions.md)** — XSS/CSRF prevention, token handling, secure patterns
- **[agents/angular-reviewer.agent.md](agents/angular-reviewer.agent.md)** — PR review criteria, risk scoring, quality gates

### For Architecture & Standards

- **[instructions/workspace-context.instructions.md](instructions/workspace-context.instructions.md)** — Workspace structure, naming conventions
- **[prompts/snippet-ts.prompt.md](prompts/snippet-ts.prompt.md)** — Code templates for components, services, tests

### For Automation

- **[instructions/create-prd.instructions.md](instructions/create-prd.instructions.md)** — Complete PRD workflow, agent interactions, validation gates
- **[agents/jira-analyst.agent.md](agents/jira-analyst.agent.md)** — Requirement analysis, Jira integration
- **[agents/tech-researcher.agent.md](agents/tech-researcher.agent.md)** — Technical planning, codebase analysis

## Workspace Standards

### Angular 20+ Patterns

- ✅ Standalone components
- ✅ Modern control flow (`@if`, `@for`, `@switch`, `@defer`)
- ✅ Signal-based local state
- ✅ NgRx for global state
- ✅ `inject()` for dependency injection
- ✅ `takeUntilDestroyed()` for subscription management

### Nx Architecture

- **Apps**: Deployable artifacts in `apps/`
- **Libraries**: Organized by domain in `libs/{domain}/{feature}/{type}`
- **Types**: feature, ui, data-access, util, api
- **Layering**: No circular dependencies, clear dependency boundaries (enforced via `.eslintrc.json`)
- **Tagging**: `domain:*`, `type:*`, `scope:lib` for graph enforcement

### Security

- Token handling with refresh mechanisms
- Authorization checks on protected routes
- XSS prevention via Angular sanitizer
- CSRF protection via HttpClientXsrfModule
- Input validation and sanitization
- Secrets management (no hardcoded tokens)

## Common Tasks

### Starting Development

```bash
npm ci --legacy-peer-deps
npx nx serve <app>
```

### Pre-Review Checks

```bash
npx nx format:write              # Auto-format code
npx nx lint <project>            # Lint specific project
npx nx affected --target=test    # Run tests for affected projects
```

### Workflow Automation

```bash
/create-prd HON-123              # Generate PRD from Jira ticket
git checkout -b feature/HON-123  # (auto-created by PRD workflow)
npx nx lint <project>            # Validate code quality
/review pr 1234                  # Get comprehensive review feedback
```

## Resources & References

| Topic | File |
| ------- | ------ |
| Copilot Commands | [copilot-instructions.md](copilot-instructions.md) |
| Daily Workflow | [AGENTS.md](../AGENTS.md) |
| Nx Conventions | [instructions/nx.instructions.md](instructions/nx.instructions.md) |
| Security Practices | [instructions/security.instructions.md](instructions/security.instructions.md) |
| PRD Workflow | [instructions/create-prd.instructions.md](instructions/create-prd.instructions.md) |
| Code Templates | [prompts/snippet-ts.prompt.md](prompts/snippet-ts.prompt.md) |
| Agent Personas | `agents/*.agent.md` |

## Version Information

| Component | Version |
| ---------- | --------- |
| **Angular** | ^20.0.0 |
| **Nx** | 21.2.1 |
| **RxJS** | 7.8+ |
| **TypeScript** | Latest stable |
| **Node.js** | Per `.nvmrc` |

## Support & Contributions

For questions or updates to this documentation:

1. Review the relevant instruction file or agent documentation
2. Check [AGENTS.md](../AGENTS.md) for workflow guidance
3. Reference [copilot-instructions.md](copilot-instructions.md) for configuration details

---

**Last Updated**: January 2026
**Maintainer**: MEP Workspace Team
