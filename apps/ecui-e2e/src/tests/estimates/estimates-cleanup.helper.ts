/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * @file estimates-cleanup.helper.ts
 *
 * Shared helpers for finding and deleting automation-created estimates.
 * Imported by both cleanup-estimates.spec.ts (standalone cleanup run) and
 * create-estimate.spec.ts (inline pre-test cleanup).
 */

import type { Page } from "@playwright/test";
import { Estimates } from "../../apis/estimates/estimates";

/**
 * Matches the exact naming pattern used by create-estimate.spec.ts:
 *   "Estimate " + Date.now()  →  13 decimal digits (e.g. "Estimate 1780645378088")
 */
export const AUTOMATION_ESTIMATE_NAME_RE = /^Estimate \d{13}$/;

/** Maximum concurrent deletes per batch to stay within API rate limits. */
const DELETE_CONCURRENCY = 5;

/**
 * Three-part dot-separated JWT structural pattern (header.payload.signature).
 * Each segment is Base64url: A-Z a-z 0-9 - _
 * This guards against a non-JWT truthy string (e.g. a numeric ID) being
 * silently passed as a Bearer token to API calls.
 */
const JWT_RE = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/;

/**
 * Extracts the bearer access token from the browser's `mepauthenticate`
 * localStorage entry set after a successful Cognito login.
 *
 * The returned value is validated against {@link JWT_RE} before being
 * returned — an unexpected shape (e.g. written by a browser extension or a
 * malformed test artifact) is rejected and treated as missing.
 *
 * @returns The raw JWT string, or `""` if not found or not a valid JWT shape.
 */
export async function extractTokenFromPage(page: Page): Promise<string> {
  const storageState = await page.context().storageState();
  for (const origin of storageState.origins ?? []) {
    const entry = origin.localStorage.find((item) => item.name === "mepauthenticate");
    if (entry?.value) {
      try {
        const parsed = JSON.parse(entry.value) as { token?: { accessToken?: string } };
        const accessToken = parsed?.token?.accessToken;
        if (typeof accessToken === "string" && JWT_RE.test(accessToken)) {
          return accessToken;
        }
      } catch {
        // malformed JSON entry — try next origin
      }
    }
  }
  return "";
}

/**
 * Decodes the JWT already stored in `mepauthenticate` and returns the
 * user's display name, falling back through common claim names.
 *
 * Avoids a second `page.evaluate` call by reusing the token obtained via
 * `extractTokenFromPage` — the JWT payload is decoded in Node, not the browser.
 *
 * @returns Display name (`name` → `email` → `preferred_username`), or `""`.
 */
export async function extractDisplayNameFromPage(page: Page): Promise<string> {
  const token = await extractTokenFromPage(page);
  if (!token) return "";
  try {
    const payloadB64 = token.split(".")[1];
    const payload = JSON.parse(Buffer.from(payloadB64, "base64").toString("utf8")) as Record<string, unknown>;
    return (
      (payload["name"] as string) ||
      (payload["email"] as string) ||
      (payload["preferred_username"] as string) ||
      ""
    );
  } catch {
    return "";
  }
}

/**
 * Lists all estimates matching the automation naming pattern and deletes them
 * in parallel batches.  Individual delete failures are logged but non-fatal
 * so one bad ID cannot abort the whole cleanup.
 *
 * @param api - An authenticated `Estimates` API client.
 * @returns Number of estimates successfully deleted.
 */
export async function deleteLeftoverEstimates(api: Estimates): Promise<number> {
  const all = await api.listEstimates();
  const leftovers = all.filter(
    (e) => typeof e.name === "string" && AUTOMATION_ESTIMATE_NAME_RE.test(e.name)
  );

  if (leftovers.length === 0) return 0;

  console.log(`[estimates-cleanup] Deleting ${leftovers.length} leftover estimate(s)...`);
  let totalDeleted = 0;

  for (let i = 0; i < leftovers.length; i += DELETE_CONCURRENCY) {
    const batch = leftovers.slice(i, i + DELETE_CONCURRENCY);
    // Collect per-item success flags, then sum — avoids mutating a counter
    // inside concurrent callbacks which reads as a data-race even though JS
    // is single-threaded.
    const results = await Promise.all(
      batch.map(async (estimate): Promise<boolean> => {
        try {
          await api.deleteEstimate(estimate.id);
          console.log(`[estimates-cleanup] ✓ ${estimate.name}`);
          return true;
        } catch (e) {
          console.warn(
            `[estimates-cleanup] ✗ Could not delete "${estimate.name}": ` +
              `${e instanceof Error ? e.message : String(e)}`
          );
          return false;
        }
      })
    );
    totalDeleted += results.filter(Boolean).length;
  }

  return totalDeleted;
}
