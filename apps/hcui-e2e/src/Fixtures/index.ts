/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// Extend the Core credential fixtures so homePage can depend on envConfig,
// making the fixture dependency graph explicit and removing the direct coupling
// to ConfigurationHelper at the Fixtures layer.
import { test as base, expect } from '../Core/Configuration/fixtures';
import { HomePage } from '../Pages/home.page';
import { Projects } from '../APIs/Projects/Projects';
import { extractBearerToken } from '../Auth/token-helper';
import { AUTH_FILE } from '../Auth/constants';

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

    // Safety guard: only allow known non-production hostnames.
    // An allowlist approach ensures any unrecognised hostname (including future
    // prod URLs that may not contain the word "prod") is blocked by default,
    // preventing accidental POST/DELETE calls against real production data.
    const ALLOWED_HOSTS = /\.stage\.|\.dev\.|localhost|\.stg\.|\.test\./i;
    const hostname = new URL(apiBaseUrl).hostname;
    if (!ALLOWED_HOSTS.test(hostname)) {
      throw new Error(
        `[projectsApi fixture] Hostname "${hostname}" is not a recognised non-production host. ` +
          `Only dev, stage, and localhost URLs are permitted. ` +
          `Remove ProjectsApiBaseUrl from the active environment JSON or target a non-production environment.`
      );
    }

    const api = new Projects(request, token, apiBaseUrl);
    await use(api);
  },
});

export { expect };

