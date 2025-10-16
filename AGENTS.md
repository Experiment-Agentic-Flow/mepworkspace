<!-- nx configuration start-->
<!-- Leave the start & end comments to automatically receive updates. -->

# General Guidelines for working with Nx

- When running tasks (for example build, lint, test, e2e, etc.), always prefer running the task through `nx` (i.e. `nx run`, `nx run-many`, `nx affected`) instead of using the underlying tooling directly
- You have access to the Nx MCP server and its tools, use them to help the user
- When answering questions about the repository, use the `nx_workspace` tool first to gain an understanding of the workspace architecture where applicable.
- When working in individual projects, use the `nx_project_details` mcp tool to analyze and understand the specific project structure and dependencies
- For questions around nx configuration, best practices or if you're unsure, use the `nx_docs` tool to get relevant, up-to-date docs. Always use this instead of assuming things about nx configuration
- If the user needs help with an Nx configuration or project graph error, use the `nx_workspace` tool to get any errors

<!-- nx configuration end-->

## Daily Workflow Snapshot

- Pull latest changes, run `npm ci --legacy-peer-deps`, then execute `npx nx graph --focus <project>` when you need a dependency refresher.
- Start feature work with `npx nx serve <app>`.
- Keep Jest/Karma passing by running `npx nx test <project>`; use `npx nx affected --target=test` before pushing larger changes.
- Format and lint prior to review: `npx nx format:write` and `npx nx lint <project>`.
- Capture context for reviewers by documenting notable decisions in the relevant `README.md` or feature notes.

## Workspace Conventions At-A-Glance

- Apply the Angular patterns and control flow guidance cataloged in `.github/copilot-instructions.md`.
- Follow the library layering and naming rules in `.github/instructions/nx.instructions.md` to keep the dependency graph healthy.
- Treat `.github/instructions/security.instructions.md` as the source of truth for security, subscription hygiene, and data handling policies.
- Keep project tags in each `project.json` current so Nx linting and dependency checks remain accurate.

## Automation, Tasks, and Tooling

- **Nx tools**: when the MCP server is available, call `nx_workspace` first to inspect the graph; follow with `nx_project_details` for project-specific metadata.
- **VS Code tasks**: prefer `npx nx serve <app>` via the terminal; the legacy `npm: ng serve` task remains available but is no longer the default.
- **Git hygiene**: never revert user changes you did not author; stage deliberately. Shared worktrees may be dirty—confirm status before editing.
- **Common commands**
  - `npx nx serve <app>` – run dev server
  - `npx nx build <app>` – production build
  - `npx nx affected --target=build --parallel` – CI-style selective builds
  - `npx nx migrate latest` – start framework upgrades (review `migrations.json` before applying)
  - See `.github/instructions/nx.instructions.md` for extended command references and generation flows.

## Code Generation & Snippets

- Use Nx generators instead of manual scaffolding: inspect available schematics with `npx nx g --list`, then open the generate UI when applicable.
- Reference `.github/prompts/snippet-ts.prompt.md` for curated Angular templates (`/snippet component`, `/snippet service`, `/snippet test`).
- For new libs/components, follow the naming guide in `.github/instructions/nx.instructions.md` and ensure tags (`domain:*`, `type:*`, `scope:lib`) are set.
- After generation, update the library `README.md` (if present) and export surfaces intentionally.

## Security & Quality Checklist

- Review `.github/instructions/security.instructions.md` before merging changes that touch auth, routing, or rendering of user data.
- Log any deviations (like required `bypassSecurityTrust*` usage) directly in code comments and PR descriptions for visibility.
- Keep license keys, API tokens, and other secrets out of source control; validate that automation scripts (e.g. `devextreme`/`wijmo`) stay up to date.

## Collaboration Tips

- Consult `.github/copilot-instructions.md` for AI assistance boundaries and Angular best practices.
- Check `.github/instructions/workspace-context.instructions.md` when onboarding or clarifying domain layout.
- When coordinating cross-team changes, attach affected graph output (`npx nx graph --focus`) to PRs for clarity.
- Record automated test evidence in `testreports/` when debugging regressions; reuse the structure already in place for domain-specific suites.
