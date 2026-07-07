/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import * as fs from "fs";
import * as path from "path";

const RUNTIME_IDS_FILENAME = ".runtime-ids.json";

export interface IEcuiRuntimeIds {
  _note?: string;
  /** Cost library IDs whose afterEach cleanup failed or was skipped. */
  PendingCostLibraryCleanupIds?: string[];
  /** Estimate IDs whose afterEach cleanup failed or was skipped. */
  PendingEstimateCleanupIds?: string[];
}

/**
 * Resolves the gitignored runtime IDs file alongside the active environment JSON.
 */
export function resolveRuntimeIdsPath(): string {
  return path.resolve(resolveActiveEnvDir(), RUNTIME_IDS_FILENAME);
}

/**
 * Registers a cost library id for best-effort deletion in global-teardown.ts
 * when per-test afterEach cleanup fails or the suite is interrupted.
 */
export function registerPendingCostLibraryCleanup(id: string): void {
  const runtimePath = resolveRuntimeIdsPath();
  const existing = readRuntimeIds(runtimePath);
  const pending = new Set(existing.PendingCostLibraryCleanupIds ?? []);
  pending.add(id);
  writeRuntimeIds(runtimePath, {
    ...existing,
    PendingCostLibraryCleanupIds: [...pending],
  });
}

/**
 * Removes a cost library id from the pending cleanup list after successful deletion.
 */
export function clearPendingCostLibraryCleanup(id: string): void {
  const runtimePath = resolveRuntimeIdsPath();
  const existing = readRuntimeIds(runtimePath);
  const pending = (existing.PendingCostLibraryCleanupIds ?? []).filter(
    (value) => value !== id
  );
  if (pending.length === 0) {
    if (fs.existsSync(runtimePath)) {
      fs.unlinkSync(runtimePath);
    }
    return;
  }
  writeRuntimeIds(runtimePath, {
    ...existing,
    PendingCostLibraryCleanupIds: pending,
  });
}

/**
 * Reads pending cost library cleanup ids for global-teardown.ts.
 */
export function readPendingCostLibraryCleanupIds(): string[] {
  return readRuntimeIds(resolveRuntimeIdsPath()).PendingCostLibraryCleanupIds ?? [];
}

/**
 * Registers an estimate id for best-effort deletion in global-teardown.ts
 * when per-test afterEach cleanup fails or the suite is interrupted.
 */
export function registerPendingEstimateCleanup(id: string): void {
  const runtimePath = resolveRuntimeIdsPath();
  const existing = readRuntimeIds(runtimePath);
  const pending = new Set(existing.PendingEstimateCleanupIds ?? []);
  pending.add(id);
  writeRuntimeIds(runtimePath, {
    ...existing,
    PendingEstimateCleanupIds: [...pending],
  });
}

/**
 * Removes an estimate id from the pending cleanup list after successful deletion.
 */
export function clearPendingEstimateCleanup(id: string): void {
  const runtimePath = resolveRuntimeIdsPath();
  const existing = readRuntimeIds(runtimePath);
  const pending = (existing.PendingEstimateCleanupIds ?? []).filter(
    (value) => value !== id
  );
  writeRuntimeIds(runtimePath, {
    ...existing,
    PendingEstimateCleanupIds: pending.length > 0 ? pending : undefined,
  });
}

/**
 * Reads pending estimate cleanup ids for global-teardown.ts.
 */
export function readPendingEstimateCleanupIds(): string[] {
  return readRuntimeIds(resolveRuntimeIdsPath()).PendingEstimateCleanupIds ?? [];
}

function readRuntimeIds(runtimePath: string): IEcuiRuntimeIds {
  if (!fs.existsSync(runtimePath)) {
    return {};
  }
  try {
    return JSON.parse(fs.readFileSync(runtimePath, "utf-8")) as IEcuiRuntimeIds;
  } catch {
    console.warn(
      `[save-runtime-ids] Could not parse "${runtimePath}" — treating as empty.`
    );
    return {};
  }
}

function writeRuntimeIds(runtimePath: string, payload: IEcuiRuntimeIds): void {
  fs.writeFileSync(
    runtimePath,
    JSON.stringify(
      {
        _note:
          "Auto-written during ecui-e2e runs. Gitignored — do NOT commit.",
        ...payload,
      },
      null,
      2
    ) + "\n",
    "utf-8"
  );
  console.log(`[save-runtime-ids] Updated runtime temp file: ${runtimePath}`);
}

function resolveActiveEnvDir(): string {
  return path.dirname(resolveActiveEnvPath());
}

/**
 * Resolves the active environment JSON path by reading `app-execution-env.json`.
 */
export function resolveActiveEnvPath(): string {
  const configDir = path.resolve(process.cwd(), "config", "environments");
  const appExecEnvPath = path.resolve(process.cwd(), "config", "app-execution-env.json");

  if (fs.existsSync(appExecEnvPath)) {
    try {
      const appExecEnv = JSON.parse(fs.readFileSync(appExecEnvPath, "utf-8")) as {
        executionEnvironment?: string;
      };
      if (appExecEnv.executionEnvironment) {
        const activeEnvPath = path.resolve(configDir, appExecEnv.executionEnvironment);
        if (/prod/i.test(path.basename(activeEnvPath))) {
          throw new Error(
            `[resolveActiveEnvPath] Refusing to write runtime ids against a prod env file.`
          );
        }
        if (fs.existsSync(activeEnvPath)) {
          return activeEnvPath;
        }
      }
    } catch (e) {
      if (e instanceof Error && e.message.includes("Refusing")) throw e;
    }
  }

  const candidates = ["devEnv.json", "stgEnv.json", "localEnv.json"];
  for (const candidate of candidates) {
    const fullPath = path.resolve(configDir, candidate);
    if (fs.existsSync(fullPath)) {
      return fullPath;
    }
  }

  throw new Error(
    `[resolveActiveEnvPath] No environment JSON found in "${configDir}".`
  );
}
