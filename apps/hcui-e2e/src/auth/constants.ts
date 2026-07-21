import * as path from "path";

/**
 * Absolute path to the saved Cognito session file for the default ProjectOwner
 * account, produced by global-setup.ts.
 *
 * Single source of truth for the ProjectOwner auth file — import this wherever
 * the ProjectOwner session is needed directly (e.g. global-setup cleanup helpers).
 * For per-account session files use {@link authFileForUser} instead.
 */
export const AUTH_FILE = path.resolve(process.cwd(), ".auth", "ProjectOwner.json");

/**
 * Returns the absolute path to the saved Cognito session file for the given
 * regionIndustryId. Each distinct logon account writes its storageState to a
 * separate file so multiple Playwright projects can run sequentially without
 * clobbering each other's sessions.
 *
 * The `.auth/` folder is gitignored — these files are never committed.
 *
 * @example
 *   authFileForUser("USElec") // → "<cwd>/.auth/USElec.json"
 */
export function authFileForUser(regionIndustryId: string): string {
  return path.resolve(process.cwd(), ".auth", `${regionIndustryId}.json`);
}
