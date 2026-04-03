# General Guidelines for working with Nx

- When running tasks (for example build, lint, test, e2e, etc.), always prefer running the task through `nx` (i.e. `nx run`, `nx run-many`, `nx affected`) instead of using the underlying tooling directly
- You have access to the Nx MCP server and its tools, use them to help the user
- When answering questions about the repository, use the Nx MCP workspace graph tooling first (commonly referenced as `nx_workspace`) to understand workspace architecture.
- When working in individual projects, use Nx MCP project-detail tooling (commonly referenced as `nx_project_details`) to analyze structure and dependencies.
- For Nx configuration and best-practices questions, use Nx MCP documentation tooling (commonly referenced as `nx_docs` in team docs) instead of assuming behavior.
- If the user needs help with an Nx configuration or project graph error, use the Nx MCP workspace graph tooling (`nx_workspace` alias) to surface graph errors.

## Extended Nx MCP Tooling Guidelines

- **Generation:**
  1. Use `nx_generators` to find schematics.
  2. Check `nx_generator_schema` for arguments.
  3. Open the UI using `nx_open_generate_ui`.
  4. Read logs using `nx_read_generator_log` upon completion.
- **Tasks (Build, Test, Lint):**
  1. Use `nx_current_running_tasks_details` and `nx_current_running_task_output` to diagnose issues.
  2. **Do not** offer to rerun "continuous" tasks.
  3. To rerun a task, always execute `nx run <taskId>` in the terminal.

## Daily Workflow Snapshot

- Pull latest changes, run `npm ci --legacy-peer-deps`, then execute `npx nx graph --focus <project>` when you need a dependency refresher.
- Start feature work with `npx nx serve <app>`.
- Keep Jest/Karma passing by running `npx nx test <project>`; use `npx nx affected --target=test` before pushing larger changes.
- Format and lint prior to review: `npx nx format:write` and `npx nx lint <project>`.

## Code Generation & Snippets

- Reference `.github/prompts/snippet-ts.prompt.md` for curated Angular templates (`/snippet component`, `/snippet service`, `/snippet test`).
- Reference `.github/prompts/create-impact-map.prompt.md` and `.github/prompts/create-high-level-design.prompt.md` for architecture discovery and high-level design workflows.
- Reference `.github/prompts/create-unit-tests.prompt.md` for branch-delta unit test generation and validation workflow.
- Ensure tags (`domain:*`, `type:*`, `scope:lib`) are set when generating new libraries.
