/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * Generate a fresh per-invocation suffix safe to embed in resource names
 * created by the EstMep specs (project names, estimate names, item
 * descriptions, etc.).
 *
 * Construction:
 *   `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
 *
 * Two complementary properties:
 *   • `Date.now()` is monotonic, so resources created back-to-back in the
 *     same worker sort by creation time when sliced into the grid.
 *   • The 6-char base-36 random suffix avoids collisions for tests that
 *     run within a single millisecond (same-millisecond `Date.now()` is
 *     common when a describe block fans out into multiple tests against
 *     the same worker; sequential awaits do not always cross a tick).
 *
 * Worker isolation note: this helper does NOT mix `workerInfo.workerIndex`
 * into the suffix. Today `playwright.config.ts` pins `workers: 1`, so a
 * single worker cannot collide with itself across millisecond boundaries
 * thanks to the random suffix. If the suite is ever scaled to multiple
 * workers, prefer extending this helper to accept a `workerInfo` arg and
 * embed `workerIndex` in the prefix rather than reverting back to per-spec
 * copies of the function — the four-lens prompt explicitly calls out
 * copy-pasted helpers as an idiom-consistency / DRY trap that bites
 * when the generation strategy needs to change.
 *
 * Used by: create-project.spec.ts, estimate-item-takeoff.spec.ts,
 * estimate-item-takeoff-length.spec.ts.
 */
export function generateRunId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
