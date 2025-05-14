# GitHub Copilot Configuration for MEP Workspace

> This guide provides configuration details for GitHub Copilot to better understand our Angular monorepo structure, coding patterns, and standards.

## Angular Version & Modern Practices

![Angular](https://img.shields.io/badge/Angular-18+-DD0031?style=flat&logo=angular&logoColor=white)
![RxJS](https://img.shields.io/badge/RxJS-7.8+-B7178C?style=flat&logo=reactivex&logoColor=white)
![NX](https://img.shields.io/badge/NX-20+-143055?style=flat&logo=nx&logoColor=white)

All code must align with **Angular 18+** practices, emphasizing:

| Feature | Implementation Approach |
|---------|-------------------------|
| Components | Standalone components by default |
| State Management | Signal-based for local state |
| Forms | Fully typed reactive forms with typesafe controls |
| Reactive Programming | RxJS 7.8+ operators with take-until pattern |
| Dependency Injection | `inject()` function over constructor injection where suitable |
| Component Inputs | Required inputs for mandatory data |
| Component Templates | Self-closing tags for components without content |
| Optimization | Defer blocks for optimized loading |
| Routing | Lazy loading with standalone component routes |

## Configuration Structure

### Core Configuration Files

| File | Purpose |
|------|---------|
| [`instructions/copilot-workspace-context.instructions.md`](instructions/copilot-workspace-context.instructions.md) | Workspace structure, naming conventions, monorepo architecture |
| [`instructions/copilot-security.instructions.md`](instructions/copilot-security.instructions.md) | Security practices, authentication patterns, XSS prevention |
| [`instructions/copilot-nx.instructions.md`](instructions/copilot-nx.instructions.md) | NX patterns, generators, project boundaries |
| [`prompts/copilot-ts.prompt.md`](prompts/copilot-ts.prompt.md) | Code templates for components, services, testing patterns |

### App & Library-Specific Configurations

- `apps/hcui/.copilotrc`: HCUI application-specific patterns and terminology
- `libs/hcui/shared/reports/feature/.copilotrc`: Reports feature library configuration

## Quick Commands Reference

### Code Generation

| Command | Purpose |
|---------|---------|
| `/snippet component` | Generate an Angular component with standard structure |
| `/snippet service` | Create a service with proper DI patterns |
| `/snippet test` | Generate component tests with testing utilities |
| `/nx generate` | Access NX code generation commands |

### NX Commands

```bash
# Library Generation
npx nx g @nx/angular:lib my-feature --directory=domain/feature --tags=scope:domain,type:feature

# Component Generation
npx nx g @nx/angular:component my-component --project=domain-feature --standalone

# NgRx Feature Generation
npx nx g @ngrx/angular:feature my-state --project=domain-data-access

# Project Operations
npx nx serve app-name        # Start development server
npx nx build app-name        # Build application
npx nx test project-name     # Run unit tests
npx nx affected:test         # Test affected projects
npx nx graph                 # View dependency graph
```

### Code Quality & Reviews

| Command | Purpose |
|---------|---------|
| `/review` | General code review of current file |
| `/review performance` | Find performance bottlenecks |
| `/review security` | Security vulnerability check |
| `/review best-practices` | Suggest Angular best practices |
| `/review accessibility` | Review for a11y issues |
| `/review complexity` | Identify code for refactoring |
| `/refactor` | Get refactoring suggestions |
| `/doc generate` | Create component/service documentation |
| `/commit` | Generate commit messages following conventions |
| `/scan secrets` | Check for committed credentials |

## Using These Configurations

For **New Components & Services**:
- Reference templates in `prompts/copilot-ts.prompt.md`
- Use the appropriate snippet command for consistent structure
- Ensure adherence to Angular 18+ practices

For **Library Development**:
- Follow NX library patterns (feature, UI, data-access, util)
- Check app/library-specific configurations in `.copilotrc` files
- Use proper tagging for maintainable dependency graph

For **Security Implementation**:
- Reference patterns in `copilot-security.instructions.md`
- Use Angular's built-in security features
- Follow CSRF protection and XSS prevention guidelines

For **Code Refactoring**:
- Use `/review` commands to identify improvement areas
- Reference patterns in `prompts/copilot-ts.prompt.md`
- Maintain adherence to coding standards during refactoring

## Extending Configurations

1. Duplicate an existing `.copilotrc` file as starting template
2. Update patterns for specific app/library needs
3. Add domain terminology to enhance Copilot understanding
4. Place in the root of the target app or library directory

## Security Best Practices

- No hardcoded secrets or tokens in source code
- Implement proper token refresh mechanisms
- Use Angular's `DomSanitizer` for XSS prevention
- Configure Content Security Policy
- Apply CSRF protection for API calls
- Use `HttpInterceptors` for security headers
- Validate input on both client and server
- Run regular security scans with `/scan secrets`
