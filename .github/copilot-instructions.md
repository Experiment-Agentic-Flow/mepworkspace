# GitHub Copilot Configuration for MEP Workspace

> Angular monorepo configuration for Mechanical, Electrical, and Plumbing (MEP) solutions

## Angular Version & Modern Practices

![Angular](https://img.shields.io/badge/Angular-20+-DD0031?style=flat&logo=angular&logoColor=white)
![RxJS](https://img.shields.io/badge/RxJS-7.8+-B7178C?style=flat&logo=reactivex&logoColor=white)
![NX](https://img.shields.io/badge/NX-21+-143055?style=flat&logo=nx&logoColor=white)

All code must follow **Angular 20+** practices:

| Feature              | Implementation Approach                                                                                                                                                                                                                                           |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Components           | Standalone components by default                                                                                                                                                                                                                                  |
| State Management     | Signal-based for local state, NgRx for global state                                                                                                                                                                                                               |
| Forms                | Fully typed reactive forms with typesafe controls                                                                                                                                                                                                                 |
| Reactive Programming | RxJS 7.8+ with takeUntilDestroyed pattern                                                                                                                                                                                                                         |
| Dependency Injection | `inject()` function over constructor injection where appropriate                                                                                                                                                                                                  |
| Component Inputs     | Required inputs for mandatory data                                                                                                                                                                                                                                |
| Component Templates  | Self-closing tags for components without content                                                                                                                                                                                                                  |
| Optimization         | Defer blocks for lazy loading                                                                                                                                                                                                                                     |
| Routing              | Lazy loading with standalone component routes                                                                                                                                                                                                                     |
| Control Flow         | Always use the new built-in control flow syntax: `@if`, `@for`, `@switch`, `@defer`. Do not use legacy `*ngIf`, `*ngFor`, `*ngSwitch*` unless maintaining backwards compatibility in legacy-only code. Prefer `@for (...; track item.id)` with explicit tracking. |

## Configuration Structure

### Core Configuration Files

| File                                                                                               | Purpose                                |
| -------------------------------------------------------------------------------------------------- | -------------------------------------- |
| [`instructions/workspace-context.instructions.md`](instructions/workspace-context.instructions.md) | Monorepo structure, naming conventions |
| [`instructions/security.instructions.md`](instructions/security.instructions.md)                   | Security practices, XSS prevention     |
| [`instructions/nx.instructions.md`](instructions/nx.instructions.md)                               | NX patterns, library structures        |
| [`prompts/snippet-ts.prompt.md`](prompts/snippet-ts.prompt.md)                                     | Code templates and patterns            |

### App & Library-Specific Configurations

- `apps/{app-name}/.copilotrc`: Application-specific patterns
- `libs/{domain}/{feature-name}/{type}/.copilotrc`: Feature library configurations

## Quick Commands

### Code Generation

| Command              | Purpose                                  |
| -------------------- | ---------------------------------------- |
| `/snippet component` | Generate an Angular component            |
| `/snippet service`   | Create a service with proper DI patterns |
| `/snippet test`      | Generate component test boilerplate      |
| `/npx nx generate`   | Access NX code generation commands       |

### Code Quality & Reviews

| Command                  | Purpose                             |
| ------------------------ | ----------------------------------- |
| `/review`                | General code review of current file |
| `/review performance`    | Find performance bottlenecks        |
| `/review security`       | Security vulnerability check        |
| `/review best-practices` | Suggest Angular best practices      |
| `/review accessibility`  | Review for a11y issues              |
| `/review complexity`     | Identify code for refactoring       |
| `/review branch` | Comprehensive review of current branch changes vs develop |

| `/refactor` | Get refactoring suggestions |
| `/doc generate` | Create component/service documentation |
| `/commit` | Generate commit messages following conventions |
| `/scan secrets` | Check for committed credentials |

## Using These Configurations

For **New Components & Services**:
- Reference templates in `prompts/snippet-ts.prompt.md`
- Use the appropriate snippet command for consistent structure
- Ensure adherence to Angular 20+ practices

For **Library Development**:

- Follow NX library patterns (feature, UI, data-access, util)
- Check app/library-specific configurations in `.copilotrc` files
- Use proper tagging for maintainable dependency graph

For **Security Implementation**:
- Review `.github/instructions/security.instructions.md`
- Use Angular's built-in security features
- Follow CSRF protection and XSS prevention guidelines

For **Code Refactoring**:

- Use `/review` commands to identify improvement areas
- Reference patterns in `prompts/snippet-ts.prompt.md`
- Maintain adherence to coding standards during refactoring

### Branch Review Workflow

- Trigger `/review branch` from Copilot Chat to load `.github/prompts/review-branch-changes.prompt.md`
- Run `git fetch origin develop:refs/remotes/origin/develop` before diffing
- Inspect local commits with `git diff origin/develop...HEAD`
- Compare remote state using `git diff origin/develop...@{u}` once an upstream is set
- List affected projects: `npx nx show projects --affected --base=origin/develop --head=HEAD`
- Visualize affected graph (optional): `npx nx graph --affected --base=origin/develop --head=HEAD`

## Extending Configurations

1. Duplicate an existing `.copilotrc` file as starting template
2. Update patterns for specific app/library needs
3. Add domain terminology to enhance Copilot understanding
4. Place in the root of the target app or library directory

## Security Reference

Consult `.github/instructions/security.instructions.md` for the authoritative checklist covering token handling, data access, XSS/CSRF mitigation, routing guards, and alert patterns.
