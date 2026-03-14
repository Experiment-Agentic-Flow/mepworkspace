---
applyTo: '**'
---

# GitHub Copilot Configuration for MEP Workspace

> Angular monorepo for Mechanical, Electrical, and Plumbing (MEP) solutions

## Tech Stack

Angular 21+ (21.1.6) · Nx 22.3.3 · RxJS 7.8+ · TypeScript (see `workspace-context.instructions.md` for versions)

## Core Patterns

**Angular 21+**: Standalone components, signals for local state, NgRx for global state. See `.github/skills/angular-patterns/` for detailed guidance.

**Nx Architecture**: Feature/UI/data-access layering, domain-driven design. See `.github/skills/nx-patterns/` for library structure & dependency rules.

**Security**: XSS prevention, CSRF protection, token handling. See `.github/skills/security-practices/` for comprehensive patterns.

## Repository Configuration

**Bitbucket Project:** `MP`  
**Bitbucket Repository:** `mepworkspace`

These values are used by Bitbucket MCP-enabled review commands (`/review pr <id>`, `/fix pr <id>`) to automatically identify the correct project and repository when interacting with pull requests.
### Agents (Multi-Step Workflows)

- **Angular Reviewer** (`agents/angular-reviewer.agent.md`): Architecture, patterns, security, performance, testing
- **Specs Workflow Orchestrator** (`agents/specs-workflow-orchestrator.agent.md`): Jira → Specs generation pipeline (converts Epic/Spike/Story tickets to Specs)
- **Git Operator** (`agents/git-operator.agent.md`): Branch creation, commits, pushes with safety checks
- **Jira Analyst** (`agents/jira-analyst.agent.md`): Extract requirements from Jira tickets
- **Tech Researcher** (`agents/tech-researcher.agent.md`): Codebase analysis & implementation planning
- **Specs Writer** (`agents/specs-writer.agent.md`): Generate Story/Epic/Spike Spec documents
- **Backend Service Discovery** (`agents/backend-service-discovery.agent.md`): Automate Swagger/OpenAPI extraction

## Ignored Paths

```bash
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
- `.github/agents/` – Multi-agent workflow definitions
