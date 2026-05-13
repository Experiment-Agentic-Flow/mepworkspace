/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// Extend the Core credential fixtures so homePage can depend on envConfig,
// making the fixture dependency graph explicit and removing the direct coupling
// to ConfigurationHelper at the Fixtures layer.
import { request as apiRequest } from "@playwright/test";
import { randomUUID } from "crypto";

import { test as base, expect } from "../Core/Configuration/fixtures";
import { HomePage } from "../Pages/home.page";
import { Projects } from "../APIs/Projects/Projects";
import { Estimates } from "../APIs/Estimates/Estimates";
import {
  extractBearerToken,
  readConnectLicenseId,
  readUserApplicationSettings,
} from "../Auth/token-helper";
import { AUTH_FILE } from "../Auth/constants";
import type { ICreateProjectRequest } from "../Core/Configuration/types";

/**
 * Allowlist of non-production hostnames that the API fixtures will talk to.
 * Centralised here so the same guard protects both `projectsApi` and the new
 * `estimatesApi` / `sharedTakeoffEstimate` fixtures — anything that creates,
 * mutates, or deletes data must run through this gate.
 */
const ALLOWED_API_HOSTS = /\.stage\.|\.dev\.|localhost|\.stg\.|\.test\.|\.ninja(?:$|\/|:)/i;

/**
 * Asserts that `apiBaseUrl` resolves to a non-production hostname before the
 * caller wires it into a destructive API client. Throws with a clear message
 * if the URL is unrecognised so the test fails fast in setup rather than at
 * the first POST/DELETE call.
 */
function assertNonProdHost(apiBaseUrl: string, fixtureName: string): void {
  const hostname = new URL(apiBaseUrl).hostname;
  if (!ALLOWED_API_HOSTS.test(hostname)) {
    throw new Error(
      `[${fixtureName} fixture] Hostname "${hostname}" is not a recognised non-production host. ` +
        `Only dev, stage, .ninja, .test., and localhost URLs are permitted. ` +
        `Check the active environment JSON's *ApiBaseUrl values or target a non-production environment.`
    );
  }
}

/**
 * Read-only handle to the Project + Estimate that every takeoff-type test in
 * a worker shares. Created once per worker, torn down when the worker exits.
 */
export interface ISharedTakeoffEstimate {
  readonly projectId: string;
  readonly projectName: string;
  readonly estimateId: string;
  readonly estimateName: string;
}

/**
 * Type declaration for all custom page-object fixtures available in tests.
 * Add new page objects here as the test suite grows.
 */
export type AppFixtures = {
  homePage: HomePage;
  /** Pre-configured Projects API client authenticated with the current session's Bearer token. */
  projectsApi: Projects;
  /**
   * Pre-configured Estimates API client (estimatedata + estimatelineitem +
   * takefforchestrators) authenticated with the current session's Bearer
   * token. Mirrors the {@link projectsApi} pattern, including the prod-host
   * guard.
   */
  estimatesApi: Estimates;
};

export type AppWorkerFixtures = {
  /**
   * Worker-scoped Project + Estimate pair shared by every UI test in the
   * worker that operates against a takeoff (HON-38253 and follow-ups).
   *
   * Created via API on first use and torn down at worker close. Per-test
   * line-item cleanup remains the test's responsibility (use the
   * `estimatesApi.deleteLineItem(...)` helper in `afterEach`).
   */
  sharedTakeoffEstimate: ISharedTakeoffEstimate;
};

/**
 * Extended test with app-specific fixtures.
 * Import `test` and `expect` from this file in all spec files
 * instead of from `@playwright/test` directly.
 */
export const test = base.extend<AppFixtures, AppWorkerFixtures>({
  // envConfig (worker-scoped) is inherited from the Core fixtures base and
  // injected here so automationLogin flows through the resolved config rather
  // than being read directly from ConfigurationHelper at module scope.
  homePage: async ({ page, envConfig }, use) => {
    const automationLogin = envConfig.automationLogin ?? false;
    const homePage = new HomePage(page, automationLogin);
    await homePage.goto();
    await use(homePage);
  },

  projectsApi: async ({ request, envConfig }, use) => {
    const token = extractBearerToken(AUTH_FILE);
    const apiBaseUrl = envConfig.projectsApiBaseUrl ?? envConfig.baseUrl;
    assertNonProdHost(apiBaseUrl, "projectsApi");
    const api = new Projects(request, token, apiBaseUrl);
    await use(api);
  },

  estimatesApi: async ({ request, envConfig }, use) => {
    const token = extractBearerToken(AUTH_FILE);
    const apiBaseUrl =
      envConfig.platformServicesApiBaseUrl ?? envConfig.baseUrl;
    assertNonProdHost(apiBaseUrl, "estimatesApi");
    const api = new Estimates(request, token, apiBaseUrl);
    await use(api);
  },

  sharedTakeoffEstimate: [
    async ({ envConfig }, use) => {
      // The auth setup project (EstMep-setup → auth.setup.ts) runs as a
      // dependency of every spec project that uses this fixture, so the
      // storageState file is guaranteed to exist by the time the first
      // test in this worker triggers fixture setup.
      const token = extractBearerToken(AUTH_FILE);
      const licenseId = readConnectLicenseId(AUTH_FILE);

      const projectsApiBaseUrl =
        envConfig.projectsApiBaseUrl ?? envConfig.baseUrl;
      const platformServicesBaseUrl =
        envConfig.platformServicesApiBaseUrl ?? envConfig.baseUrl;
      assertNonProdHost(projectsApiBaseUrl, "sharedTakeoffEstimate (projects)");
      assertNonProdHost(
        platformServicesBaseUrl,
        "sharedTakeoffEstimate (platform services)"
      );

      // Worker-scoped APIRequestContext — the per-test `request` fixture is
      // not available at worker scope, so we build a fresh context that
      // outlives any single test. Disposed in teardown below.
      const ctx = await apiRequest.newContext();
      const projectsApi = new Projects(ctx, token, projectsApiBaseUrl);
      const estimatesApi = new Estimates(ctx, token, platformServicesBaseUrl);

      // Per-invocation suffix so multiple workers and back-to-back runs
      // never collide on resource names.
      const runId = `${Date.now().toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 6)}`;
      const projectName = `E2E-TakeoffSuite-${runId}`;
      const estimateName = `E2E-Estimate-${runId}`;

      const today = new Date();
      const oneYearFromToday = new Date(today);
      oneYearFromToday.setFullYear(today.getFullYear() + 1);

      const projectPayload: ICreateProjectRequest = {
        id: null,
        name: projectName,
        description:
          "E2E Takeoff Suite shared project — safe to delete (HON-38253)",
        startDate: today.toISOString(),
        endDate: oneYearFromToday.toISOString(),
        licenseId,
      };

      const project = await projectsApi.createProject(projectPayload);
      if (!project.id) {
        throw new Error(
          "[sharedTakeoffEstimate] POST /projects succeeded but returned no id; cannot proceed."
        );
      }

      // Read the test user's region/industry/tenant from the storageState so
      // the orchestrator payload matches the customer's actual settings.
      // The Ajit-CA-Electrical user created by the staging seed is
      // industry=Electrical, region=CA, customerId=1654514970169251 — the
      // saga silently rejects mismatched values (HTTP 202 + no event), so
      // we pull these from `applicationSettings` rather than hard-coding.
      const userSettings = readUserApplicationSettings(AUTH_FILE);
      const customerForestId = `MepWbsCustomerForest_${userSettings.tenant}_${envConfig.environment}`;

      let estimateId: string | undefined;
      try {
        // Build a complete-enough Estimate model so the orchestrator saga
        // accepts the create. The values below mirror the defaults that
        // `manage-estimate.component.ts` and `EstimateViewModel`'s
        // constructor populate; we pin every field the form fills in
        // instead of relying on server-side defaults.
        const dueDate = new Date(today);
        dueDate.setFullYear(dueDate.getFullYear() + 1);
        const estimate = await estimatesApi.createEstimate({
          transactionId: randomUUID(),
          isNewProject: false,
          correlationId: randomUUID(),
          customerForestId,
          newEstimate: {
            name: estimateName,
            estimateid: "",
            estimatorName: "Playwright",
            industry: userSettings.industry,
            region: userSettings.region,
            laborUnits: "Trimble Labor",
            availableLaborUnits: ["Trimble Labor"],
            mcaaLaborChosen: false,
            currency: "USD",
            status: "InProgress",
            measurementSystem: "US customary units (feet, inches)",
            dueDate: dueDate.toISOString(),
            version: 2,
            isDeleted: false,
            isModelBased: false,
            contentLanguage: "en",
            physicalDrawings: [],
            projectId: project.id,
            projectName,
          },
          projectId: project.id,
          projectName,
          trimbleConnectLicenseId: licenseId,
          options: {
            bidBreakdownsFeatureFlag: false,
          },
        });
        estimateId = estimate?.id;
        if (!estimateId) {
          throw new Error(
            "[sharedTakeoffEstimate] POST /estimateorchestrator/estimate succeeded but returned no id. " +
              `Response payload: ${JSON.stringify(estimate)}`
          );
        }
      } catch (e) {
        // Make a best-effort cleanup of the project so we don't leave a
        // half-provisioned environment behind when estimate creation fails.
        try {
          await projectsApi.deleteProject(project.id);
        } catch {
          /* swallow — original error is the one to surface */
        }
        await ctx.dispose();
        throw e;
      }

      try {
        await use({
          projectId: project.id,
          projectName,
          estimateId,
          estimateName,
        });
      } finally {
        // Teardown order: estimates first (a project cannot be deleted while
        // it has children), then the project itself. Each step is wrapped
        // independently so a failure in one does not skip the next.
        try {
          await estimatesApi.deleteAllEstimatesForProject(project.id);
        } catch (e) {
          console.warn(
            `[sharedTakeoffEstimate] Failed to delete estimates for project ${project.id}: ` +
              `${e instanceof Error ? e.message : String(e)}`
          );
        }
        try {
          await projectsApi.deleteProject(project.id);
        } catch (e) {
          console.warn(
            `[sharedTakeoffEstimate] Failed to delete project ${project.id}: ` +
              `${e instanceof Error ? e.message : String(e)}`
          );
        }
        await ctx.dispose();
      }
    },
    { scope: "worker" },
  ],
});

export { expect };
