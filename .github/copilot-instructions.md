---
applyTo: '**'
---

# GitHub Copilot Configuration for MEP Workspace

> Angular monorepo for Mechanical, Electrical, and Plumbing (MEP) solutions

## Tech Stack

Angular 20+ · Nx 21.2.1 · RxJS 7.8+ · TypeScript (see `workspace-context.instructions.md` for versions)

## Core Patterns

**Angular 20+**: Standalone components, signals for local state, NgRx for global state. See `.github/skills/angular-patterns/` for detailed guidance.

**Nx Architecture**: Feature/UI/data-access layering, domain-driven design. See `.github/skills/nx-patterns/` for library structure & dependency rules.

**Security**: XSS prevention, CSRF protection, token handling. See `.github/skills/security-practices/` for comprehensive patterns.

## Quick Commands

| Command | Purpose |
|---------|---------|
| `/snippet component` | Generate standalone Angular component |
| `/snippet service` | Generate service with DI patterns |
| `/snippet test` | Generate test boilerplate |
| `/review` | Code review (file or staged changes) |
| `/review branch` | Compare current branch vs develop |
| `/review security` | Security vulnerability check |
| `/create-specs <JIRA-KEY>` | Generate implementation Spec from Jira ticket |

### Agents (Multi-Step Workflows)

- **Angular Reviewer** (`agents/angular-reviewer.agent.md`): Architecture, patterns, security, performance, testing
- **Specs Workflow Orchestrator** (`agents/specs-workflow-orchestrator.agent.md`): Jira → Specs generation pipeline
- **Git Operator** (`agents/git-operator.agent.md`): Branch creation, commits, pushes with safety checks
- **Jira Analyst** (`agents/jira-analyst.agent.md`): Extract requirements from Jira tickets
- **Tech Researcher** (`agents/tech-researcher.agent.md`): Codebase analysis & implementation planning
- **Specs Writer** (`agents/specs-writer.agent.md`): Generate Story/Epic/Spike Spec documents
- **Backend Service Discovery** (`agents/backend-service-discovery.agent.md`): Automate Swagger/OpenAPI extraction

## Ignored Paths

```
**/node_modules/**
**/dist/**
**/.angular/**
**/coverage/**
**/testreports/**
**/tmp/**
```

## Learn More

- `.github/instructions/` – Detailed reference documentation
- `.github/prompts/` – Reusable slash commands & templates
- `.github/skills/` – Specialized knowledge modules (loaded on-demand)
