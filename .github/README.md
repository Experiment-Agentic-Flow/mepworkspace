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
│   ├── _shared/                                      # Reusable sub-agent invocation guides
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
├── prompts/                                          # Code templates & snippets
│   ├── create-specs.prompt.md                        # AI-powered Specs generation workflow
│   ├── review-branch-changes.prompt.md               # Branch-level review workflow
│   └── snippet-ts.prompt.md                          # Angular/TypeScript templates
├── skills/                                           # Domain-specific knowledge modules
│   ├── angular-patterns/                             # Angular 20+ patterns & RxJS best practices
│   ├── backend-service-discovery/                    # Auto-discover backend APIs
│   ├── google-docs-extraction/                       # Extract content from Google Docs
│   ├── nx-patterns/                                  # Nx monorepo architecture & layering rules
│   ├── security-practices/                           # Security patterns & threat mitigation
│   └── specs-generation/                   # Spec section (consolidated)
```

## Key Features

### 🤖 AI-Powered Workflows

| Feature              | Command                    | Purpose                                                      |
| -------------------- | -------------------------- | ------------------------------------------------------------ |
| **Specs Generation** | `/create-specs <JIRA-KEY>` | Convert Jira ticket → implementation-ready Spec              |
| **Code Review**      | `/review pr <ID>`          | Comprehensive PR review (architecture, security, testing)    |
| **Branch Review**    | `/review branch`           | Compare current branch vs develop using branch review prompt |
| **Code Snippets**    | `/snippet component`       | Generate Angular component template                          |
| **Snippets**         | `/snippet service`         | Generate service/facade template                             |
| **Snippets**         | `/snippet test`            | Generate test boilerplate                                    |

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

This fully automated workflow:

- Analyzes Jira requirements
- Researches codebase impacts
- Generates comprehensive Spec
- Validates quality
- Creates feature branch with local commit
- Prompts for branch push confirmation

Use `--push` flag to auto-push:

```bash
/create-specs HON-123 --push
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
- **[skills/nx-patterns/SKILL.md](skills/nx-patterns/SKILL.md)** — Library layering, domain patterns, dependency rules

### For Code Quality & Security

- **[instructions/security.instructions.md](instructions/security.instructions.md)** — XSS/CSRF prevention, token handling, secure patterns
- **[agents/angular-reviewer.agent.md](agents/angular-reviewer.agent.md)** — PR review criteria, risk scoring, quality gates

### For Architecture & Standards

- **[instructions/workspace-context.instructions.md](instructions/workspace-context.instructions.md)** — Workspace structure, naming conventions
- **[prompts/snippet-ts.prompt.md](prompts/snippet-ts.prompt.md)** — Code templates for components, services, tests
- **[skills/specs-generation/SKILL.md](skills/specs-generation/SKILL.md)** — Spec section building blocks

### For Automation

- **[prompts/create-specs.prompt.md](prompts/create-specs.prompt.md)** — User entry point for Specs workflow
- **[agents/specs-workflow-orchestrator.agent.md](agents/specs-workflow-orchestrator.agent.md)** — Execution flow and transition guards
- **[skills/specs-workflow-routing/SKILL.md](skills/specs-workflow-routing/SKILL.md)** — Canonical routing and naming
- **[skills/specs-workflow-state-machine/SKILL.md](skills/specs-workflow-state-machine/SKILL.md)** — Workflow state machine reference
- **[skills/specs-subagent-invocation/SKILL.md](skills/specs-subagent-invocation/SKILL.md)** — Subagent invocation standards
- **[skills/specs-error-handling/SKILL.md](skills/specs-error-handling/SKILL.md)** — Error taxonomy and templates
- **[skills/specs-backend-validation-gate/SKILL.md](skills/specs-backend-validation-gate/SKILL.md)** — Backend validation gate
- **[skills/specs-validation/SKILL.md](skills/specs-validation/SKILL.md)** — Canonical validation/scoring policy
- **[agents/jira-analyst.agent.md](agents/jira-analyst.agent.md)** — Requirement analysis, Jira integration
- **[agents/tech-researcher.agent.md](agents/tech-researcher.agent.md)** — Technical planning, codebase analysis
- **[prompts/review-branch-changes.prompt.md](prompts/review-branch-changes.prompt.md)** — Branch review workflow
- **[agents/backend-service-discovery.agent.md](agents/backend-service-discovery.agent.md)** — Automated backend API discovery and extraction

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
/create-specs HON-123            # Generate Specs from Jira ticket
git checkout -b feature/HON-123  # (auto-created by Specs workflow)
npx nx lint <project>            # Validate code quality
/review pr 1234                  # Get comprehensive review feedback
```

## Resources & References

| Topic                | File                                                                               |
| -------------------- | ---------------------------------------------------------------------------------- |
| Copilot Commands     | [copilot-instructions.md](copilot-instructions.md)                                 |
| Daily Workflow       | [AGENTS.md](../AGENTS.md)                                                          |
| Nx Conventions       | [skills/nx-patterns/SKILL.md](skills/nx-patterns/SKILL.md)                         |
| Security Practices   | [instructions/security.instructions.md](instructions/security.instructions.md)     |
| Specs Workflow       | [prompts/create-specs.prompt.md](prompts/create-specs.prompt.md)                   |
| Code Templates       | [prompts/snippet-ts.prompt.md](prompts/snippet-ts.prompt.md)                       |
| Branch Review Prompt | [prompts/review-branch-changes.prompt.md](prompts/review-branch-changes.prompt.md) |
| Spec Section         | [skills/specs-generation/SKILL.md](skills/specs-generation/SKILL.md)               |
| Agent Personas       | [agents/](agents)                                                                  |

## Version Information

| Component      | Version       |
| -------------- | ------------- |
| **Angular**    | ^20.0.0       |
| **Nx**         | 21.2.1        |
| **RxJS**       | 7.8+          |
| **TypeScript** | Latest stable |
| **Node.js**    | Per `.nvmrc`  |

## Support & Contributions

For questions or updates to this documentation:

1. Review the relevant instruction file or agent documentation
2. Check [AGENTS.md](../AGENTS.md) for workflow guidance
3. Reference [copilot-instructions.md](copilot-instructions.md) for configuration details

---

**Last Updated**: January 2026
**Maintainer**: MEP Workspace Team
