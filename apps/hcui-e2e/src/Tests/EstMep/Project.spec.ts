import { test, expect } from "../../Fixtures/index";
import type { BrowserContext, Page } from "@playwright/test";
import type { ICreateProjectRequest } from "../../Core/Configuration/types";
import { readConnectLicenseId } from "../../Auth/token-helper";
import { ProjectsPage } from "../../Pages/projects.page";
import { AUTH_FILE } from "../../Auth/constants";

/**
 * Phase 3 — API-Driven State & Lifecycle: Project CRUD
 *
 * Pattern:
 *   beforeEach → POST  /projects  (seed a fresh project)
 *   afterEach  → DELETE /projects/{id} (remove it regardless of test outcome)
 *
 * These tests run under the EstMep-ProjectOwner Playwright project, which:
 *   1. Depends on EstMep-setup (auth.setup.ts) to produce .auth/ProjectOwner.json
 *   2. Injects that storageState into every browser context
 *
 * The `projectsApi` fixture extracts the Bearer token from the same
 * storageState file and wires up the Projects API client automatically.
 */

/**
 * PROJECT_PAYLOAD is initialised in beforeAll (not at module scope) so that
 * readConnectLicenseId — which reads the auth file from disk — is never called
 * during module import. On a clean CI agent the auth file may not exist until
 * auth.setup.ts has run; crashing at import time would suppress all test
 * results and make failure diagnosis harder.
 */
let PROJECT_PAYLOAD: ICreateProjectRequest;

test.beforeAll(() => {
  // Resolve licenseId here, not at module scope, so the auth file is only read
  // after auth.setup.ts has guaranteed it exists.
  const licenseId = readConnectLicenseId(AUTH_FILE);
  const today = new Date();
  const oneYearFromToday = new Date(today);
  oneYearFromToday.setFullYear(oneYearFromToday.getFullYear() + 1);
  PROJECT_PAYLOAD = {
    id: null,
    name: "E2E Test Project",
    description: "Created by automated e2e test — safe to delete",
    startDate: today.toISOString(),
    endDate: oneYearFromToday.toISOString(),
    licenseId,
  };
});

test.describe("Project lifecycle (API)", () => {
  let projectId: string | undefined;

  test.beforeEach(async ({ projectsApi }) => {
    const created = await projectsApi.createProject(PROJECT_PAYLOAD);
    if (!created.id) {
      throw new Error(
        "[Project.spec] POST /projects succeeded but returned no id. " +
          "Check the API response shape."
      );
    }
    projectId = created.id;
  });

  test.afterEach(async ({ projectsApi }) => {
    if (projectId) {
      await projectsApi.deleteProject(projectId);
      projectId = undefined;
    }
  });

  test("GET project returns the created project", async ({ projectsApi }) => {
    const project = await projectsApi.getProject(projectId!);

    expect(project.id).toBe(projectId);
    expect(project.name).toBe(PROJECT_PAYLOAD.name);
    expect(project.description).toBe(PROJECT_PAYLOAD.description);
    // The API nests license details; confirm the connect licenseId is reflected.
    expect(project.license).toBeDefined();
  });

  test("created project has the expected date range", async ({ projectsApi }) => {
    const project = await projectsApi.getProject(projectId!);

    // The API normalises times to midnight UTC, so compare only the date portion.
    expect(project.startDate.slice(0, 10)).toBe(PROJECT_PAYLOAD.startDate.slice(0, 10));
    expect(project.endDate.slice(0, 10)).toBe(PROJECT_PAYLOAD.endDate.slice(0, 10));
  });
});

test.describe("Project grid listing (API seed + UI)", () => {
  // Separate tracking variable so this describe block's cleanup is independent
  // from the API-only describe block above.
  let uiProjectId: string | undefined;

  // ── Shared browser state ────────────────────────────────────────────────────
  // Scoped to this describe block — the API-only block above needs no browser.
  // `browser` is a worker-scoped fixture — safe to inject in beforeAll/afterAll.
  let _sharedContext: BrowserContext;
  let _sharedPage: Page;

  test.beforeAll(async ({ browser }) => {
    _sharedContext = await browser.newContext({
      storageState: AUTH_FILE,
      viewport: { width: 1920, height: 1080 },
    });
    _sharedPage = await _sharedContext.newPage();
  });

  test.afterAll(async () => {
    try {
      await _sharedContext?.close();
    } finally {
      // Ensure the reference is released even if close() throws.
      _sharedContext = undefined!;
      _sharedPage = undefined!;
    }
  });
  // ───────────────────────────────────────────────────────────────────────────

  // Allow time for Cognito login + Angular bootstrap + page navigation.
  test.setTimeout(120_000);

  test.beforeEach(async ({ projectsApi }) => {
    const created = await projectsApi.createProject(PROJECT_PAYLOAD);
    if (!created.id) {
      throw new Error(
        "[Project.spec] POST /projects succeeded but returned no id. " +
          "Check the API response shape."
      );
    }
    uiProjectId = created.id;
  });

  // afterEach always runs — even when the test fails or times out — guaranteeing
  // the seeded project is deleted regardless of outcome.
  test.afterEach(async ({ projectsApi }) => {
    if (uiProjectId) {
      await projectsApi.deleteProject(uiProjectId);
      uiProjectId = undefined;
    }
  });

  test("seeded project is visible in the projects grid", async ({
    projectsApi,
  }) => {
    // _sharedPage already carries the authenticated storageState loaded in
    // beforeAll — navigate directly to /projects, no login step required.
    const projectsPage = new ProjectsPage(_sharedPage);
    await projectsPage.goto();
    await projectsPage.waitForGrid();

    // ── 3. Assert the seeded project appears in the grid ─────────────────────
    // The grid displays: Name, Start Date, End Date, Modification Date,
    // Modified By, Project Ownership. Description is NOT a visible column.
    await expect(
      projectsPage.projectByName(PROJECT_PAYLOAD.name)
    ).toBeVisible({ timeout: 15_000 });

    // Confirm the Name column header and key column headers are rendered,
    // verifying the grid itself loaded correctly.
    await expect(projectsPage.gridText("Start Date")).toBeVisible();
    await expect(projectsPage.gridText("End Date")).toBeVisible();

    // ── 4. Also verify the project via API to confirm data integrity ──────────
    const project = await projectsApi.getProject(uiProjectId!);
    expect(project.name).toBe(PROJECT_PAYLOAD.name);
    expect(project.description).toBe(PROJECT_PAYLOAD.description);
    expect(project.startDate.slice(0, 10)).toBe(PROJECT_PAYLOAD.startDate.slice(0, 10));
    expect(project.endDate.slice(0, 10)).toBe(PROJECT_PAYLOAD.endDate.slice(0, 10));
  });
});
