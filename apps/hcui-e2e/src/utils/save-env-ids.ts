/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import * as fs from "fs";
import * as path from "path";

/**
 * Auto-saves provisioned drawing-bearing estimate IDs to the active environment JSON.
 * Called after direct provisioning successfully provisions the estimate and drawing.
 *
 * The provisioning does NOT mandate this — operators can still copy/paste manually if preferred.
 * But auto-saving eliminates the "manual config step" friction.
 *
 * Implementation: Reads the JSON file, updates the two ID fields, writes back with
 * 2-space indentation (matches the existing style).
 *
 * @param projectId - The Trimble Connect project ID (SharedDrawingTakeoffProjectId)
 * @param estimateId - The MEP estimate ID (SharedDrawingTakeoffEstimateId)
 * @param envPath - Absolute path to the environment JSON (e.g., dev-env.json, stg-env.json)
 */
export async function saveDrawingEstimateIds(
  projectId: string,
  estimateId: string,
  envPath: string
): Promise<void> {
  // Write provisioned IDs to a gitignored runtime temp file alongside the env JSON.
  // This keeps the committed env JSON clean (no dirty git tree) while still giving
  // global-teardown.ts a place to read the IDs for post-suite cleanup.
  //
  // File: config/environments/.runtime-ids.json  (gitignored)
  const runtimePath = path.resolve(path.dirname(envPath), ".runtime-ids.json");
  const payload = {
    _note: "Auto-written by saveDrawingEstimateIds during a test run. Gitignored — do NOT commit.",
    SharedDrawingTakeoffProjectId: projectId,
    SharedDrawingTakeoffEstimateId: estimateId,
  };
  fs.writeFileSync(runtimePath, JSON.stringify(payload, null, 2) + "\n", "utf-8");
  console.log(
    `[saveDrawingEstimateIds] Provisioned IDs written to runtime temp file:\n` +
      `  ${runtimePath}\n` +
      `  SharedDrawingTakeoffProjectId:  "${projectId}"\n` +
      `  SharedDrawingTakeoffEstimateId: "${estimateId}"`
  );
}

/**
 * Reads provisioned drawing-bearing estimate IDs from the runtime temp file.
 * Returns undefined if the file does not exist or cannot be parsed.
 *
 * Used by the `sharedDrawingTakeoffEstimate` fixture to pick up IDs written
 * by a previous worker in the same run, so that a respawned worker reuses
 * the already-provisioned estimate instead of creating a fresh one.
 */
export function readRuntimeIds(): {
  SharedDrawingTakeoffProjectId?: string;
  SharedDrawingTakeoffEstimateId?: string;
} | undefined {
  const runtimePath = path.resolve(
    process.cwd(),
    "config",
    "environments",
    ".runtime-ids.json"
  );
  if (!fs.existsSync(runtimePath)) return undefined;
  try {
    const parsed = JSON.parse(fs.readFileSync(runtimePath, "utf-8")) as {
      SharedDrawingTakeoffProjectId?: string;
      SharedDrawingTakeoffEstimateId?: string;
    };
    return parsed;
  } catch {
    return undefined;
  }
}

/**
 * Resolves the active environment JSON path by reading `app-execution-env.json`,
 * which is the source of truth for which environment is currently active.
 * Falls back to scanning for the first existing candidate if the config is missing.
 *
 * @returns Absolute path to the active environment JSON
 * @throws If the active environment JSON cannot be resolved
 */
export function resolveActiveEnvPath(): string {
  const configDir = path.resolve(process.cwd(), "config", "environments");

  // Primary: read app-execution-env.json to get the active environment filename.
  const appExecEnvPath = path.resolve(process.cwd(), "config", "app-execution-env.json");
  if (fs.existsSync(appExecEnvPath)) {
    try {
      const appExecEnv = JSON.parse(fs.readFileSync(appExecEnvPath, "utf-8")) as {
        executionEnvironment?: string;
      };
      if (appExecEnv.executionEnvironment) {
        const activeEnvPath = path.resolve(configDir, appExecEnv.executionEnvironment);
        // prod-env.json is intentionally excluded to prevent auto-save from writing test IDs
        // into production config.
        if (path.basename(activeEnvPath) === "prod-env.json") {
          throw new Error(
            `[resolveActiveEnvPath] Refusing to save test IDs to prod-env.json. ` +
              `Set app-execution-env.json to dev-env.json or stg-env.json.`
          );
        }
        if (fs.existsSync(activeEnvPath)) {
          return activeEnvPath;
        }
      }
    } catch (e) {
      if (e instanceof Error && e.message.includes("Refusing")) throw e;
      // JSON parse error or missing field — fall through to candidate scan
    }
  }

  // Fallback: scan for first existing candidate (dev before stg).
  // prod-env.json is intentionally excluded to prevent auto-save from writing test IDs
  // into production config. If prod support is needed in the future, gate it behind an
  // explicit ALLOW_PROD_AUTOSAVE environment variable.
  const candidates = ["dev-env.json", "stg-env.json"];

  for (const candidate of candidates) {
    const fullPath = path.resolve(configDir, candidate);
    if (fs.existsSync(fullPath)) {
      return fullPath;
    }
  }

  throw new Error(
    `[resolveActiveEnvPath] No environment JSON found in "${configDir}".\n` +
      `Expected one of: ${candidates.join(", ")}`
  );
}

/**
 * Deletes the runtime temp file (`.runtime-ids.json`) used to communicate
 * provisioned drawing-estimate IDs between the fixture layer and the global
 * lifecycle hooks.
 *
 * Called by the `sharedDrawingTakeoffEstimate` fixture on successful post-suite
 * teardown so that `global-setup` and `global-teardown` can detect a clean
 * environment and skip their expensive Phase-1 API loops.
 *
 * Safe to call when the file does not exist — treated as a no-op.
 */
export function clearRuntimeIdsFile(): void {
  const runtimePath = path.resolve(
    process.cwd(),
    "config",
    "environments",
    ".runtime-ids.json"
  );
  if (!fs.existsSync(runtimePath)) return;
  try {
    fs.unlinkSync(runtimePath);
    console.log(`[clearRuntimeIdsFile] Deleted runtime IDs file: ${runtimePath}`);
  } catch (e) {
    console.warn(
      `[clearRuntimeIdsFile] Could not delete runtime IDs file: ` +
        `${e instanceof Error ? e.message : String(e)}`
    );
  }
}
