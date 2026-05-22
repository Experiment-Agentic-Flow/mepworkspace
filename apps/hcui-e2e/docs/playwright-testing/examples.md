# Playwright Testing — concrete examples

Real, currently-passing patterns from `apps/hcui-e2e`. Use these as the
nearest-neighbour template when generating a new spec.

## Auth-only smoke (page seed)

`src/Tests/EstMep/Projects.seed.spec.ts` — bootstraps the canonical
"authenticated Projects listing" starting state. Reuse this seed for any
future UI scenario that operates on `/projects`.

```ts
import { test } from "../../Fixtures/index";
import { ProjectsPage } from "../../Pages/projects.page";

test.describe("Projects page seed", () => {
  test("lands on the authenticated Projects page", async ({ page }) => {
    const projectsPage = new ProjectsPage(page);
    await projectsPage.goto();
    await projectsPage.waitForGrid();
  });
});
```

Key idea: a seed has **no assertions on business logic**. It only proves
the bootstrap path is reachable, so the planner / generator / healer in
the Playwright Agents loop can rely on it as a starting state.

## API-only lifecycle

`src/Tests/EstMep/Project.spec.ts` — beforeEach POST → afterEach DELETE
guarantees cleanup even on test failure.

```ts
import { test, expect } from "../../Fixtures/index";
import type { ICreateProjectRequest } from "../../Core/Configuration/types";
import { readConnectLicenseId } from "../../Auth/token-helper";
import { AUTH_FILE } from "../../Auth/constants";

let PROJECT_PAYLOAD: ICreateProjectRequest;
const RUN_ID = Date.now().toString(36);

test.beforeAll(() => {
  // Resolve licenseId here, not at module scope, so the auth file is
  // only read after auth.setup.ts has guaranteed it exists.
  const licenseId = readConnectLicenseId(AUTH_FILE);
  const today = new Date();
  const oneYear = new Date(today);
  oneYear.setFullYear(oneYear.getFullYear() + 1);
  PROJECT_PAYLOAD = {
    id: null,
    name: `E2E Test Project ${RUN_ID}`,
    description: "Created by automated e2e test — safe to delete",
    startDate: today.toISOString(),
    endDate: oneYear.toISOString(),
    licenseId,
  };
});

test.describe("Project lifecycle (API)", () => {
  let projectId: string | undefined;

  test.beforeEach(async ({ projectsApi }) => {
    const created = await projectsApi.createProject(PROJECT_PAYLOAD);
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
    expect(project.name).toContain("E2E Test Project");
  });
});
```

Notes:
- `PROJECT_PAYLOAD` is built in `beforeAll`, not at module scope, so
  `readConnectLicenseId` runs after `auth.setup.ts`.
- Per-test `RUN_ID` (or per-call `generateRunId()`) keeps names unique
  even when two tests run in the same millisecond.

## UI test with API capture for cleanup

`src/Tests/EstMep/CreateProject.spec.ts` (excerpt) — UI drives the
gesture, network capture provides the resource ID for guaranteed
cleanup.

```ts
test("Create Project via UI and verify round-trip", async ({ page }) => {
  const form = buildFormFields();
  const projectsPage = new ProjectsPage(page);
  await projectsPage.goto();
  await projectsPage.waitForGrid();

  const createModal = await projectsPage.openCreateModal();
  await expect(createModal.modal).toHaveAccessibleName("Create Project");
  await createModal.fillForm(form);

  // Listener registered BEFORE clickCreate to avoid the race where the
  // response returns before waitForResponse subscribes.
  const postResponse = page.waitForResponse(
    (resp) =>
      resp.url().includes("/tc/api/2.0/projects") &&
      resp.request().method() === "POST" &&
      resp.ok(),
    { timeout: 30_000 }
  );
  await createModal.clickCreate();
  const created = (await (await postResponse).json()) as IProject;
  expect(created.id, "POST /projects must return an id for cleanup")
    .toBeTruthy();
  createdProjectId = created.id;            // captured in describe-scope let

  await expect(createModal.modal).toBeHidden();

  await projectsPage.goto();
  await projectsPage.waitForGrid();
  await expect(projectsPage.projectByName(form.name)).toBeVisible({
    timeout: 15_000,
  });

  // Re-open the Edit modal and assert every field round-trips.
  const editModal = await projectsPage.openEditModalFor(form.name);
  await expect.poll(async () => editModal.nameInput.inputValue())
    .toBe(form.name);
  await expect.poll(async () => editModal.descriptionInput.inputValue())
    .toBe(form.description);
  // …
});
```

## Worker-scoped resource fixture

`src/Fixtures/index.ts` — `sharedTakeoffEstimate` creates a Project +
Estimate via API once per worker, every takeoff-type test reuses them,
both are torn down at worker close.

```ts
sharedTakeoffEstimate: [
  async ({ envConfig }, use) => {
    const token = extractBearerToken(AUTH_FILE);
    const licenseId = readConnectLicenseId(AUTH_FILE);

    const projectsApiBaseUrl = envConfig.projectsApiBaseUrl ?? envConfig.baseUrl;
    const platformServicesBaseUrl =
      envConfig.platformServicesApiBaseUrl ?? envConfig.baseUrl;
    assertNonProdHost(projectsApiBaseUrl, "sharedTakeoffEstimate (projects)");
    assertNonProdHost(platformServicesBaseUrl, "sharedTakeoffEstimate (platform)");

    // Worker-scoped APIRequestContext — the per-test `request` fixture is
    // not available at worker scope, so build one that outlives any
    // single test and dispose it in teardown.
    const ctx = await apiRequest.newContext();
    const projectsApi = new Projects(ctx, token, projectsApiBaseUrl);
    const estimatesApi = new Estimates(ctx, token, platformServicesBaseUrl);

    const project = await projectsApi.createProject(/* … */);
    let estimateId: string | undefined;
    try {
      const estimate = await estimatesApi.createEstimate(/* … */);
      estimateId = estimate.id;
    } catch (e) {
      // Best-effort cleanup so we don't leave a half-provisioned env behind.
      try { await projectsApi.deleteProject(project.id); } catch { /* surface original */ }
      await ctx.dispose();
      throw e;
    }

    try {
      await use({ projectId: project.id, estimateId, /* … */ });
    } finally {
      // Teardown order: estimates first (a project cannot be deleted
      // while it has children), then the project itself. Each step is
      // wrapped independently so a failure in one does not skip the
      // next.
      try { await estimatesApi.deleteAllEstimatesForProject(project.id); }
      catch (e) { console.warn(/* … */); }
      try { await projectsApi.deleteProject(project.id); }
      catch (e) { console.warn(/* … */); }
      await ctx.dispose();
    }
  },
  { scope: "worker" },
],
```

## API client with orchestrator-saga polling

`src/APIs/Estimates/Estimates.ts` (excerpt) — orchestrator endpoints
return `202 Accepted` immediately and the resource appears later. The
client absorbs the polling so tests stay simple.

```ts
async createEstimate(data: ICreateEstimateRequest): Promise<IEstimate> {
  const response = await this.request.post(
    `${this.apiBaseUrl}/estimateorchestrator/estimate`,
    { headers: this.authHeaders, data }
  );
  await this.assertOk(response, "POST /estimateorchestrator/estimate");

  const text = (await response.text()).trim();
  if (text.length > 0) {
    return JSON.parse(text) as IEstimate;
  }

  // 202 with empty body — orchestrator accepted the request and is
  // running the saga asynchronously. Poll the listing until the
  // resource shows up (or 90 s timeout).
  return this.waitForEstimateByName(data.newEstimate.name, 90_000);
}
```

## Where to look first when writing something new

| New thing | Look at |
|-----------|---------|
| New POM | `projects.page.ts` (full grid + modal interactions) or `project-modal.page.ts` (modal-only) |
| New API client | `Projects.ts` (canonical) or `Estimates.ts` (with saga polling) |
| New worker fixture | `sharedTakeoffEstimate` in `Fixtures/index.ts` |
| New UI test | `CreateProject.spec.ts` |
| New API test | `Project.spec.ts` |
| New seed | `Projects.seed.spec.ts` |
| Grid dblclick → navigation gesture | `BasePage.resilientDblClickRow` (in `base.page.ts`) — call it from your POM as in `all-estimates.page.ts::goToEstimate`. See [assertions.md §10](assertions.md) for the failure modes it defends against. |
