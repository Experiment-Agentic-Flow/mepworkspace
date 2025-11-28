---
applyTo: '**'
---

You are in an nx workspace using Nx 21.2.1 and npm as the package manager.

You have access to the Nx MCP server and the tools it provides. Use them. Follow these guidelines in order to best help the user:

# General Guidelines

- When answering questions, use the nx_workspace tool first to gain an understanding of the workspace architecture
- For questions around nx configuration, best practices or if you're unsure, use the nx_docs tool to get relevant, up-to-date docs!! Always use this instead of assuming things about nx configuration
- If the user needs help with an Nx configuration or project graph error, use the 'nx_workspace' tool to get any errors
- To help answer questions about the workspace structure or simply help with demonstrating how tasks depend on each other, use the 'nx_visualize_graph' tool

# Generation Guidelines

If the user wants to generate something, use the following flow:

- learn about the nx workspace and any specifics the user needs by using the 'nx_workspace' tool and the 'nx_project_details' tool if applicable
- get the available generators using the 'nx_generators' tool
- decide which generator to use. If no generators seem relevant, check the 'nx_available_plugins' tool to see if the user could install a plugin to help them
- get generator details using the 'nx_generator_schema' tool
- you may use the 'nx_docs' tool to learn more about a specific generator or technology if you're unsure
- decide which options to provide in order to best complete the user's request. Don't make any assumptions and keep the options minimalistic
- open the generator UI using the 'nx_open_generate_ui' tool
- wait for the user to finish the generator
- read the generator log file using the 'nx_read_generator_log' tool
- use the information provided in the log file to answer the user's question or continue with what they were doing

# Running Tasks Guidelines

If the user wants help with tasks or commands (which include keywords like "test", "build", "lint", or other similar actions), use the following flow:

- Use the 'nx_current_running_tasks_details' tool to get the list of tasks (this can include tasks that were completed, stopped or failed).
- If there are any tasks, ask the user if they would like help with a specific task then use the 'nx_current_running_task_output' tool to get the terminal output for that task/command
- Use the terminal output from 'nx_current_running_task_output' to see what's wrong and help the user fix their problem. Use the appropriate tools if necessary
- If the user would like to rerun the task or command, always use `nx run <taskId>` to rerun in the terminal. This will ensure that the task will run in the nx context and will be run the same way it originally executed
- If the task was marked as "continuous" do not offer to rerun the task. This task is already running and the user can see the output in the terminal. You can use 'nx_current_running_task_output' to get the output of the task to verify the output.

---

# Monorepo Architecture & Conventions (Domain Guidance)

The following sections consolidate the prior NX configuration guidance (v1) with the current automated assistant instructions so humans and automation share a single source of truth.

## Workspace Structure Patterns

| Pattern Type            | Path Format                           | Notes                                                             |
| ----------------------- | ------------------------------------- | ----------------------------------------------------------------- |
| Applications            | `apps/{app}`                          | Deployable artifacts only; keep logic in libs                     |
| Libraries (domain root) | `libs/{domain}`                       | Group related feature slices (e.g. `shared`, `hcui`, `livecount`) |
| Feature Slice           | `libs/{domain}/{feature-name}/{type}` | Types defined below                                               |

### Library Types

| Type        | Directory Pattern           | Purpose                                                | Allowed Dependencies           |
| ----------- | --------------------------- | ------------------------------------------------------ | ------------------------------ |
| feature     | `.../{feature}/feature`     | Orchestrating (smart) components & feature composition | ui, data-access, util, api     |
| ui          | `.../{feature}/ui`          | Presentational / dumb components                       | util                           |
| data-access | `.../{feature}/data-access` | State (NgRx), facades, services, queries, effects      | util, api                      |
| util        | `.../{feature}/util`        | Pure functions, mappers, lightweight helpers           | util (same or lower), std libs |
| api         | `.../{feature}/api`         | Typed API contracts (interfaces, DTOs), adapters       | util                           |

Optional extended types (only if already used): `model`, `testing`, `config`. Keep them minimal to avoid taxonomy bloat.

## Layering & Dependency Rules

```mermaid
---
config:
  layout: dagre
---
flowchart TB
 subgraph subGraph0["Feature A"]
    direction LR
        Feature_A["Feature"]
        Models_A["Models"]
        API_A["API"]
        UI_A["UI"]
        Utilities_A["Utilities"]
        Data_Access_A["Data_Access"]
  end
 subgraph subGraph1["Feature B"]
    direction LR
        Feature_B["Feature"]
        Models_B["Models"]
        API_B["API"]
        UI_B["UI"]
        Utilities_B["Utilities"]
        Data_Access_B["Data_Access"]
  end
    Feature_A --> UI_A & Utilities_A & Data_Access_A
    UI_A --> Utilities_A & Models_A
    Data_Access_A --> Utilities_A & API_A & Models_A
    Utilities_A --> Models_A
    Models_A --> API_A & Feature_X["Feature X"]
    Feature_B --> UI_B & Utilities_B & Data_Access_B
    UI_B --> Utilities_B & Models_B
    Data_Access_B --> Utilities_B & API_B & Models_B
    Utilities_B --> Models_B
    Models_B --> API_B & Feature_X
    Feature_A -- Smart Components --> Feature_X
    Feature_B -- Smart Components --> Feature_X
    API_A -- State/Operations --> Feature_X
    API_B -- State/Operations --> Feature_X

    Feature_A:::C_Feature
    Models_A:::C_Models
     API_A:::C_API
     Feature_B:::C_Feature
     Models_B:::C_Models
     API_B:::C_API
     Feature_X:::C_Shared
    classDef C_Feature fill:#48C7AD,stroke:#48C7AD,color:#000000
    classDef C_Models stroke-width:1px, stroke-dasharray:none, stroke:#FBB35A, fill:#FFEFDB, color:#8F632D
    classDef C_API fill:#9C4DBC,stroke:#9C4DBC
    classDef C_Shared stroke-width:1px, stroke-dasharray:none, stroke:#FF5978, fill:#FFDFE5, color:#8E2236
```

**Feature Lib**
Provides smart components that provide business use cases for the domain (e.g. estimate-list, drawings-list)

**Data-Access Library**
Responsible for communicating with web services, handling state management, and exposing "Feature Library API" where needed

**UI Library**
Responsible for basic presentational components that can be re-used within a feature library or other UI components

**Utility Library**
Responsible for helper functions / services that can be used by Feature, Data-Access, or UI library types

**Model Library**
Simple library for sharing models with any other library type

**Library Api**
Responsible for providing state / operations for external features to consume

### Rules

1. Feature libs MAY depend on UI, Utilities, Data-Access, Models, and API of the same domain (and shared domain libs tagged as shared).
2. UI libs MAY depend only on Utilities and Models of the same domain or shared libs. UI libs MUST NOT depend on Feature, Data-Access, or API.
3. Data-Access libs MAY depend only on Utilities, Models, and API of the same domain or shared libs. Data-Access libs MUST NOT depend on Feature or UI.
4. Utilities libs MAY depend only on Models of the same domain or shared libs. Utilities libs MUST NOT depend on Feature, UI, Data-Access, or API.
5. Models libs MAY depend only on API and shared abstractions. Models libs MUST NOT depend on Feature, UI, Data-Access, or Utilities.
6. API libs MAY depend only on Utilities and shared abstractions. API libs expose contracts only; no runtime coupling upward. API is not a subfolder of Utilities.
7. Avoid cross-domain feature-to-feature imports; use shared abstractions or API contracts for cross-domain communication.
8. No circular dependencies (Nx will flag—treat as build break).

### Tagging & Enforcement (Recommended)

Add / maintain tags in each `project.json` (example):

```jsonc
{
  "name": "hcui-estimate-data-access",
  "tags": ["domain:hcui", "type:data-access", "scope:lib"],
}
```

## Common Nx Commands (Human Cheat Sheet)

| Command                                                  | Purpose                                          |
| -------------------------------------------------------- | ------------------------------------------------ |
| `npx nx graph`                                           | Visualize dependency graph                       |
| `npx nx serve <app>`                                     | Run dev server for app                           |
| `npx nx build <app>`                                     | Production build                                 |
| `npx nx test <project>`                                  | Run Jest/Karma tests                             |
| `npx nx lint <project>`                                  | Lint a project                                   |
| `npx nx affected:test`                                   | Tests for changed graph subset                   |
| `npx nx affected --target=build`                         | Affected builds only                             |
| `npx nx format:write`                                    | Apply formatting                                 |
| `npx nx g @nx/angular:lib <name>`                        | Generate Angular library (standalone compatible) |
| `npx nx g @nx/angular:component <name> --project=<proj>` | Generate component in a lib                      |

## Generation Strategy

Prefer generating libraries at the domain root with explicit type folder (e.g., `libs/livecount/estimate/feature`). Keep names short; rely on path for context rather than long identifiers.

### Naming Guidelines

| Artifact        | Example                                  | Notes                  |
| --------------- | ---------------------------------------- | ---------------------- |
| Feature lib     | `hcui-takeoff-graphical-feature`         | Suffix with `-feature` |
| UI lib          | `shared-navigation-ui`                   | Suffix `-ui`           |
| Data access lib | `shared-estimating-drawings-data-access` | Suffix `-data-access`  |
| Util lib        | `shared-datetime-util`                   | Suffix `-util`         |
| API lib         | `shared-estimate-api`                    | Suffix `-api`          |

Avoid duplicating the domain name inside the feature segment when already implied by path.

## Cross-Domain Sharing

Use `shared` domain for generic cross-cutting concerns. If something begins to accumulate domain logic, relocate it to that domain’s api/util libs and expose stable contracts instead of deep imports.

## Boundary Anti-Patterns (Flag During Review)

| Smell                                                  | Why It’s Bad                  | Preferred Fix                      |
| ------------------------------------------------------ | ----------------------------- | ---------------------------------- |
| Feature importing another feature’s component directly | Tight coupling                | Move shared piece to ui or api lib |
| Data-access importing feature component                | Violates layering             | Extract interface/event contract   |
| Wildcard barrel (`export *`) across feature root       | Increases accidental exposure | Explicit exports in index.ts       |
| Util holding stateful singletons                       | Hidden global state           | Move to data-access service        |

## Automation & CI Tips

| Goal                     | Tooling                                                  |
| ------------------------ | -------------------------------------------------------- |
| Enforce affected-only CI | `npx nx affected --target=test --parallel`               |
| Track graph drift        | `npx nx graph --file=dependencies.html` in docs pipeline |
| Bundle size watch        | `npx nx build <app> --stats-json` + analyzer             |

## Migration Guidance

When upgrading Nx or Angular:

1. Run `npx nx migrate latest` (or specific version)
2. Review `migrations.json` and apply, commit
3. Run tests & affected builds
4. Update doc sections here only if patterns materially change

## Quick Decision Checklist (When Adding Code)

| Question                             | If Yes      | If No                |
| ------------------------------------ | ----------- | -------------------- |
| Is it deployable?                    | App         | Library              |
| Combines multiple UI + state pieces? | Feature lib | UI/Data-access split |
| Pure transformation / formatting?    | Util        | Feature/Data-access  |
| Reusable API contract?               | API lib     | Keep local first     |
