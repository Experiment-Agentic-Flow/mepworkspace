---
applyTo: '**'
---

# GitHub Copilot Configuration for MEP Workspace

> Angular monorepo for Mechanical, Electrical, and Plumbing (MEP) solutions

## Tech Stack

![Angular](https://img.shields.io/badge/Angular-20+-DD0031?style=flat&logo=angular&logoColor=white)
![RxJS](https://img.shields.io/badge/RxJS-7.8+-B7178C?style=flat&logo=reactivex&logoColor=white)
![NX](https://img.shields.io/badge/NX-21+-143055?style=flat&logo=nx&logoColor=white)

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
