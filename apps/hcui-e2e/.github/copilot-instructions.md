# Copilot Instructions — hcui-e2e

`apps/hcui-e2e` is a Playwright end-to-end test suite. All code in this directory **is** test code. Do not suggest adding unit tests for helpers, page objects, fixtures, or utilities inside this workspace — they are test infrastructure, not application code.

## Automation Workflow
- Always use the Playwright agent workflow for automation: Planner Agent → Generator Agent → Healer Agent.
- Never write automation test code manually without going through these agents first.
- Agents are defined at workspace-root `.github/agents/` (see `playwright-test-planner.agent.md`, `playwright-test-generator.agent.md`, `playwright-test-healer.agent.md`).
- Detailed documentation can be found in `apps/hcui-e2e/docs/playwright-agents.md`.
