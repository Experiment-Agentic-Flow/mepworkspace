/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * @file CreateProject.seed.spec.ts
 *
 * Seed test for the Playwright Agents loop (planner -> generator -> healer)
 * for the "Create Project (UI)" scenario.
 *
 * What seed tests do
 * ------------------
 * Playwright Agents execute a seed test to bootstrap the browser into the
 * exact state the scenario starts from. The planner runs the seed once to
 * explore from a realistic starting point; the generator includes the seed
 * file as context in the generated `.spec.ts` (`// seed: <path>` comment).
 *
 * Why this seed lives under est-mep/
 * ---------------------------------
 * The file is matched by the `EstMep-ProjectOwner` Playwright project in
 * `playwright.config.ts`, which runs every test through the worker-scoped
 * `loggedInContext` fixture (see `src/fixtures/index.ts`). That fixture
 * reuses the cached `.auth/ProjectOwner.json` session when the token is
 * still valid, and falls back to a full Cognito UI login only when it has
 * expired — so the user is always authenticated when the test starts.
 *
 * A seed placed at `src/tests/seed.spec.ts` (project root) would run under
 * the unauthenticated `chromium` project and could not reach `/projects`.
 *
 * What it does
 * ------------
 * Lands on the Projects listing page and waits for the grid to render. This
 * is the canonical starting state for any UI test that creates / edits /
 * deletes Projects via the UI.
 */

import { test } from "../../fixtures/index";
import { ProjectsPage } from "../../pages/projects.page";

test.describe("Create Project seed", () => {
  test("lands on the authenticated Projects page", async ({ page }) => {
    const projectsPage = new ProjectsPage(page);
    await projectsPage.goto();
    await projectsPage.waitForGrid();
  });
});
