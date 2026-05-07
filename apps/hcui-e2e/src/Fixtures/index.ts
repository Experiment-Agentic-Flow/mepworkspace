/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// Extend the Core credential fixtures so homePage can depend on envConfig,
// making the fixture dependency graph explicit and removing the direct coupling
// to ConfigurationHelper at the Fixtures layer.
import * as path from "path";
import { test as base, expect } from '../Core/Configuration/fixtures';
import { HomePage } from '../Pages/home.page';
import { Projects } from '../APIs/Projects/Projects';
import { extractBearerToken } from '../Auth/token-helper';

/**
 * Absolute path to the saved Cognito session file.
 * Must match the path used in src/Tests/EstMep/auth.setup.ts.
 */
const AUTH_FILE = path.resolve(process.cwd(), ".auth", "ProjectOwner.json");

/**
 * Type declaration for all custom page-object fixtures available in tests.
 * Add new page objects here as the test suite grows.
 */
export type AppFixtures = {
  homePage: HomePage;
  /** Pre-configured Projects API client authenticated with the current session's Bearer token. */
  projectsApi: Projects;
};

/**
 * Extended test with app-specific fixtures.
 * Import `test` and `expect` from this file in all spec files
 * instead of from `@playwright/test` directly.
 */
export const test = base.extend<AppFixtures>({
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

    // Safety guard: refuse to run destructive API calls (POST/DELETE) against
    // any hostname that looks like a production environment. This prevents
    // accidental data mutation if a ProdEnv.json is ever added and seeded from
    // StgEnv.json without removing ProjectsApiBaseUrl.
    if (/prod/i.test(apiBaseUrl)) {
      throw new Error(
        `[projectsApi fixture] Refusing to run against a production API URL: "${apiBaseUrl}". ` +
          `Remove ProjectsApiBaseUrl from the active environment JSON or target a non-production environment.`
      );
    }

    const api = new Projects(request, token, apiBaseUrl);
    await use(api);
  },
});

export { expect };

