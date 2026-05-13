/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * @file Projects.seed.spec.ts
 *
 * Page-level seed test for the Playwright Agents loop (planner -> generator
 * -> healer). Bootstraps the browser into the canonical starting state for
 * any UI scenario that operates on the Projects listing page (Create, Edit,
 * Delete, Search, etc.).
 *
 * What seed tests do
 * ------------------
 * Playwright Agents execute a seed test to bootstrap the browser into the
 * exact state a scenario starts from. The planner runs the seed once to
 * explore from a realistic starting point; the generator includes the seed
 * file as context in the generated `.spec.ts` (`// seed: <path>` comment);
 * the healer uses it to reproduce the failing test's starting state.
 *
 * Why this seed lives under EstMep/
 * ---------------------------------
 * The file is matched by the `EstMep-ProjectOwner` Playwright project in
 * `playwright.config.ts`, which:
 *   1. Depends on `EstMep-setup` (auth.setup.ts) to produce
 *      `.auth/ProjectOwner.json`.
 *   2. Injects that storageState into every browser context so the user is
 *      already authenticated when the test starts.
 *
 * A seed placed at `src/Tests/seed.spec.ts` (project root) would run under
 * the unauthenticated `chromium` project and could not reach `/projects`.
 *
 * What it does
 * ------------
 * Lands on the Projects listing page and waits for the grid to render. This
 * is the canonical starting state for any UI test that creates / edits /
 * deletes / searches Projects via the UI. Reuse this seed for any future
 * Projects-page scenario; create a new `*.seed.spec.ts` only if the test
 * starts on a different page.
 */

import { test } from "../../Fixtures/index";
import { ProjectsPage } from "../../Pages/projects.page";

test.describe("Projects page seed", () => {
  test("lands on the authenticated Projects page", async ({ page }) => {
    const projectsPage = new ProjectsPage(page);
    await projectsPage.goto();
    await projectsPage.waitForGrid();
  });
});
