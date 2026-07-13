/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * @file automation-prefixes.ts
 *
 * Single source of truth for every automation-reserved naming prefix used
 * across the hcui-e2e suite.  Any project or estimate whose name starts with
 * one of these strings was created by test automation and is safe to delete
 * without risking user data.
 *
 * **Where each prefix originates:**
 *
 * | Prefix                         | Source                                         |
 * |--------------------------------|------------------------------------------------|
 * | `E2E-TakeoffSuite-`            | `sharedTakeoffEstimate` fixture (per-worker)   |
 * | `E2E-SharedGraphicalTakeoff-`  | `provisionDrawingEstimateDirectly` util        |
 * | `Playwright E2E test `         | `create-estimate.spec.ts` UI test              |
 * | `E2E-CreateProject-`           | `create-project.spec.ts` UI test               |
 *
 * **Where this is consumed:**
 *   - `global-setup.ts`                      — pre-run orphan sweep
 *   - `global-teardown.ts`                   — post-run full sweep
 *   - `src/utils/purge-automation-estimates.ts` — shared sweep utility
 *   - `scripts/purge-automation-data.ts`     — on-demand manual purge
 *
 * When adding a new spec that creates its own project / estimate, add the
 * naming prefix here and ensure the spec also has a per-test `afterEach`
 * delete (Level-1 cleanup) for the fast path.
 */

export const AUTOMATION_NAME_PREFIXES: readonly string[] = [
  /** sharedTakeoffEstimate fixture — one fresh project per worker per run. */
  "E2E-TakeoffSuite-",
  /** provisionDrawingEstimateDirectly — shared graphical takeoff estimate. */
  "E2E-SharedGraphicalTakeoff-",
  /** create-estimate.spec.ts — UI test that creates an estimate via the wizard. */
  "Playwright E2E test ",
  /** create-project.spec.ts — UI test that creates a project via the modal. */
  "E2E-CreateProject-",
] as const;

/**
 * Returns `true` if the given resource name was created by test automation.
 * Safe to call with `undefined` / `null` (returns `false`).
 */
export function isAutomationResource(name: string | undefined | null): boolean {
  if (!name) return false;
  return AUTOMATION_NAME_PREFIXES.some((pfx) => name.startsWith(pfx));
}
