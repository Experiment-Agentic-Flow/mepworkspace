# GitHub Copilot NX Configuration

> Configuration for NX-specific patterns in the MEP Workspace monorepo (v1)

## Workspace Structure

The NX workspace follows an Angular monorepo pattern with applications and libraries organized by feature domains:

| Pattern Type | Path Format |
|--------------|-------------|
| Applications | `apps/{app-name}` |
| Libraries | `libs/{domain}/{lib-type}` |
| Features | `libs/{domain}/{feature-name}/{type}` |

## Common NX Commands

| Command | Description |
|---------|-------------|
| `npx nx serve {app}` | Serve the specified application |
| `npx nx build {app}` | Build the specified application |
| `npx nx test {project}` | Run tests for the specified project |
| `npx nx affected:test` | Run tests affected by changes |
| `npx nx g @nrwl/angular:lib {library-name}` | Generate a new Angular library |
| `npx nx g @nrwl/angular:component {component-name} --project={project}` | Generate a new component in the specified project |

## Library Types

The monorepo uses a modular structure with the following library types:

### Feature
- **Description**: Smart components that implement business logic for a specific feature
- **Pattern**: `libs/{domain}/{feature-name}/feature`

### UI
- **Description**: Presentational components with minimal logic
- **Pattern**: `libs/{domain}/{feature-name}/ui`

### Data Access
- **Description**: State management, services, and data access logic
- **Pattern**: `libs/{domain}/{feature-name}/data-access`

### Utility
- **Description**: Utility functions and helpers
- **Pattern**: `libs/{domain}/{feature-name}/util`

### API
- **Description**: API interfaces and service implementations
- **Pattern**: `libs/{domain}/{feature-name}/api`

## Dependency Management Rules

For maintaining architectural integrity, follow these dependency rules:

1. Feature libraries can depend on UI, data-access, and util libraries
2. UI libraries should not depend on feature or data-access libraries
3. Data-access libraries should not depend on feature libraries
4. Avoid circular dependencies between libraries
5. Lower-level libraries should not depend on higher-level libraries
