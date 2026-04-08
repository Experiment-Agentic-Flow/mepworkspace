# GitHub Copilot Configuration for MEP Workspace

> Global context for the Angular monorepo (Mechanical, Electrical, and Plumbing solutions).

## Tech Stack & Architecture
- **Tech Stack:** Angular 21.1.6, Nx 22.3.3, RxJS 7.8+, TypeScript, npm
- **Core Patterns:** Angular 21+ Standalone components, signals for local state, NgRx for global state. Nx Feature/UI/data-access layering.
- **Naming Conventions:**
  - Components: PascalCase + `Component` suffix
  - Services: PascalCase + `Service` suffix
  - Interfaces: PascalCase + `I` prefix
  - Modules: PascalCase + `Module` suffix

## Workspace Structure
- `apps/`: Standalone applications (hcui, livecount, sxui, ecui, etc.)
- `libs/`: Shared libraries and feature modules
- `tools/`: Development and workspace tools
- `automation/`: Testing and automation scripts

## Repository Configuration
- **Bitbucket Project:** `MP` | **Repository:** `mepworkspace`
*(Used by Bitbucket MCP-enabled review commands `/review pr <id>` and `/fix pr <id>`)*

## Agents & Workflows
Specialized agents in `agents/`:
- **Angular Reviewer:** Architecture, patterns, security, performance, testing
- **Specs Workflow Orchestrator:** Jira → Specs generation pipeline
- **Git Operator:** Branch creation, commits, pushes with safety checks
- **Jira Analyst:** Extract requirements from Jira tickets
- **Tech Researcher:** Codebase analysis & implementation planning
- **Specs Writer:** Generate Story/Epic/Spike Specs
- **Backend Service Discovery:** Automate Swagger/OpenAPI extraction

## Ignored Paths
Copilot should ignore: `**/node_modules/**`, `**/dist/**`, `**/.angular/**`, `**/coverage/**`, `**/testreports/**`, `**/tmp/**`.
