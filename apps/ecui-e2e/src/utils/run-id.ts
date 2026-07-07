/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * Generate a fresh per-invocation suffix safe to embed in resource names
 * created by ECUI specs (cost library names, item descriptions, etc.).
 *
 * Construction:
 *   `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
 *
 * The base-36 timestamp keeps names sortable by creation time; the random
 * suffix avoids collisions when multiple resources are created within the
 * same millisecond in a single worker.
 */
export function generateRunId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
