# hcui-e2e Playwright Agents

This document covers how to use the Playwright Agents (planner, generator, healer) for `apps/hcui-e2e`. Read it when working on Playwright specs (`specs/*.md`), test specs (`src/tests/**/*.spec.ts`), test setup files (`src/tests/**/*.setup.ts`), or agent definitions at the workspace-root `.github/agents/*.agent.md`.

This project uses the official Playwright Test Agents (introduced in v1.56) to plan, generate, and heal end-to-end tests through the agentic loop.

Agent definitions live at the workspace-root `.github/agents/` (alongside other shared agents such as `unit-test-generator.agent.md` and `angular-reviewer.agent.md`):

- `playwright-test-planner.agent.md`
- `playwright-test-generator.agent.md`
- `playwright-test-healer.agent.md`

Placing them at the workspace root makes them discoverable by VS Code Copilot's agent dropdown for every app in the monorepo — not just `hcui-e2e`.

Each agent file declares the `playwright-test` MCP server inline in its frontmatter (`npx playwright run-test-mcp-server`), so the agents are self-contained: VS Code Copilot launches the server on demand from that frontmatter declaration. The duplicate stdio config at `apps/hcui-e2e/.vscode/mcp.json` is retained for ad-hoc IDE usage from within the `apps/hcui-e2e` folder context and is not required for the workspace-root agents to work. `npx playwright run-test-mcp-server` resolves because `@playwright/test` is declared in the workspace-root `package.json`, so `npm ci` installs the `playwright` binary into the workspace-root `node_modules/.bin`.

Regenerate after every Playwright upgrade with (run from the workspace root so it writes to the workspace-root `.github/agents/`):

```bash
npx playwright init-agents --loop=vscode
```

## Workflow

```
Planner (browse app) -> specs/*.md  ->  Generator (run + record) -> src/tests/.../*.spec.ts  ->  Healer (fix failures)
```

Each agent runs the Playwright MCP browser, so it operates the live application. Always run agents against `dev` or `stg`, never `prod` (the `projectsApi` fixture's allowlist will block prod hostnames either way).

## Seed test convention

Every scenario should reference a **seed test** that pre-establishes authentication and any starting page state. The planner uses the seed to bootstrap the browser before exploring; the generator includes it as context for the generated `.spec.ts`.

For authenticated scenarios, place the seed under `src/tests/est-mep/` so it runs as part of the `EstMep-ProjectOwner` Playwright project (configured with `storageState`). Example:

- `src/tests/est-mep/create-project.seed.spec.ts` — lands on `/projects`, waits for the grid.

Do NOT put authenticated seeds at `src/tests/seed.spec.ts` — that path runs under the `chromium` project which has no `storageState`.

## Calling each agent (Cursor chat)

Reference an agent by its filename in the chat. Cursor's MCP integration will route through the `playwright-test` MCP server. Suggested prompts:

### Planner

> Use @playwright-test-planner to generate a test plan for "<scenario>". Seed test: `src/tests/est-mep/<scenario>.seed.spec.ts`. Base URL is read from the active environment JSON. Save the plan to `specs/est-mep-<scenario>.md`.

### Generator

> Use @playwright-test-generator to generate the test from `specs/est-mep-<scenario>.md`. Save to `src/tests/est-mep/<scenario>.spec.ts`. Use `fixtures/index` for `test`/`expect` and any API client fixtures (e.g. `projectsApi`). Follow the standards in `apps/hcui-e2e/.cursor/rules/testing/playwright-standards.mdc`.

### Healer

> Use @playwright-test-healer to fix the failing test `src/tests/est-mep/<scenario>.spec.ts` against dev. Keep the cleanup contract intact (do not skip `afterEach` API deletes).

## Mandatory generation rules

The generator MUST comply with the Playwright standards documented at `apps/hcui-e2e/docs/playwright-standards.md`. Quick summary:

- Import `test` and `expect` from `../../fixtures/index`, never from `@playwright/test` directly.
- Use Page Object Models from `src/pages/` rather than inlining selectors.
- Locator priority: Static IDs / `data-testid` > `getByRole/Label/Text` > stable semantic class. Never XPath, never deep CSS.
- Use only web-first assertions (`await expect(locator).toXxx()`).
- Never call `page.waitForTimeout()` — ESLint `playwright/no-wait-for-timeout` is set to `error`.
- API cleanup belongs in `afterEach`. Capture project ids from `POST /tc/api/2.0/projects` responses with `page.waitForResponse()`.

## Healer guardrails

When the healer cannot make a test pass after a reasonable number of attempts:

- Mark the failing assertion `test.fixme()` with a comment explaining the observed-vs-expected mismatch.
- Never silence a test by removing assertions — surface the failure instead.
- Never use `page.waitForLoadState('networkidle')` — it's discouraged by the framework and unreliable on Angular.

## Files the agents own / never delete

- `specs/*.md` — owned by the planner; edit by re-running the planner.
- `src/tests/est-mep/*.spec.ts` — owned by the generator initially; subsequent edits go through the healer or a manual PR.
- Workspace-root `.github/agents/playwright-test-{planner,generator,healer}.agent.md` — regenerated by `init-agents` (run from the workspace root); do not edit by hand.
- `apps/hcui-e2e/.vscode/mcp.json` — historical artifact from an earlier `init-agents` run inside `apps/hcui-e2e/`; do not edit by hand. The agents themselves no longer depend on this file (they declare the MCP server inline in their frontmatter).

## When NOT to use the agents

- Adding helpers, types, fixtures, or API clients — these are infrastructure code, write them manually.
- Touching `playwright.config.ts`, `global-setup.ts`, or `configuration-helper.ts` — these are framework, not test plans.
- Refactoring an existing passing test that doesn't need behavior changes — let it ride.
