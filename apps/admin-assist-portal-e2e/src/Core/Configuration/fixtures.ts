import * as fs from "fs";
import * as path from "path";
import { test as base, expect } from "@playwright/test";
import type { IEnvironmentConfiguration, ILogin } from "./types";
import { ConfigurationHelper } from "./configuration-helper";

/**
 * Path where global-setup.ts writes the fully-resolved environment configuration.
 * Each Playwright worker reads this file once instead of re-running the Azure
 * App Configuration + Key Vault resolution chain.
 *
 * The .auth/ folder is gitignored — this file is never committed.
 */
export const RESOLVED_CONFIG_PATH = path.resolve(
  process.cwd(),
  ".auth",
  "resolved-config.json"
);

type WorkerFixtures = {
  /**
   * The fully-resolved environment configuration, as written by global-setup.
   * Includes resolved credentials in users.userList[].userName / .password.
   */
  envConfig: IEnvironmentConfiguration;

  /**
   * Lookup a login entry by RegionIndustryId.
   * Throws if no matching login exists in the active environment.
   */
  getLogin: (regionIndustryId: string) => ILogin;
};

/**
 * Test base with credential-resolution fixtures.
 *
 * @example
 *   import { test, expect } from "../../Core/Configuration/fixtures";
 *
 *   test("user can log in", async ({ page, getLogin, envConfig }) => {
 *     const login = getLogin("ProjectOwner");
 *     await page.goto(envConfig.baseUrl);
 *     await page.fill("#username", login.userName);
 *   });
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export const test = base.extend<{}, WorkerFixtures>({
  envConfig: [
    async ({}, use) => {
      let cfg: IEnvironmentConfiguration | null = null;

      if (fs.existsSync(RESOLVED_CONFIG_PATH)) {
        try {
          const parsed = JSON.parse(
            fs.readFileSync(RESOLVED_CONFIG_PATH, "utf-8")
          ) as IEnvironmentConfiguration;

          // Guard against stale cache: if the cached environment does not match
          // the environment currently selected in app-execution-env.json, the
          // file was written during a previous run targeting a different
          // environment. Discard it and resolve fresh so the correct base URL,
          // credentials, and automationLogin value are used.
          const currentEnv = ConfigurationHelper.environmentConfiguration.environment;
          if (parsed.environment !== currentEnv) {
            console.warn(
              `[fixtures] Stale resolved config detected — cached env is "${parsed.environment}" ` +
                `but app-execution-env.json selects "${currentEnv}". Regenerating in-process.`
            );
          } else {
            cfg = parsed;
          }
        } catch (e) {
          throw new Error(
            `[fixtures] Failed to parse resolved config at "${RESOLVED_CONFIG_PATH}". ` +
              `Delete the file and re-run to regenerate it. Cause: ${e instanceof Error ? e.message : String(e)}`
          );
        }
      }

      if (!cfg) {
        // Fallback: no file, stale file, or ad-hoc run that bypassed globalSetup.
        console.warn(
          `[fixtures] Resolved config not found or stale at "${RESOLVED_CONFIG_PATH}". ` +
            `Falling back to in-process resolution. Run via "npx playwright test" ` +
            `to use the cached version.`
        );
        await ConfigurationHelper.resolveCredentials();
        cfg = ConfigurationHelper.environmentConfiguration;
      }

      await use(cfg);
    },
    { scope: "worker" },
  ],

  getLogin: [
    async ({ envConfig }, use) => {
      // Optional ad-hoc credential override. When both env vars are set,
      // every getLogin(...) call returns these credentials instead of the
      // App-Config-resolved ones. Use for one-off local runs against a
      // specific tenant user without editing the environment JSON or the
      // Azure App Config — never commit credentials here.
      //   PLAYWRIGHT_OVERRIDE_USERNAME=<email>
      //   PLAYWRIGHT_OVERRIDE_PASSWORD=<password>
      const overrideUser = process.env.PLAYWRIGHT_OVERRIDE_USERNAME;
      const overridePass = process.env.PLAYWRIGHT_OVERRIDE_PASSWORD;
      const hasOverride = !!(overrideUser && overridePass);
      if (hasOverride) {
        console.log(
          `[fixtures] Using PLAYWRIGHT_OVERRIDE_USERNAME for all logins ` +
            `("${overrideUser}"). PLAYWRIGHT_OVERRIDE_PASSWORD is set.`
        );
      }

      const fn = (regionIndustryId: string): ILogin => {
        const login = envConfig.users.userList.find(
          (l) => l.regionIndustryId === regionIndustryId
        );
        if (!login) {
          const available = envConfig.users.userList
            .map((l) => l.regionIndustryId)
            .join(", ");
          throw new Error(
            `[fixtures] No login found for regionIndustryId: "${regionIndustryId}". ` +
              `Available: [${available}]. Check the active environment file under config/environments/.`
          );
        }
        if (hasOverride) {
          return { ...login, userName: overrideUser, password: overridePass };
        }
        return login;
      };
      await use(fn);
    },
    { scope: "worker" },
  ],
});

export { expect };
