/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/** IDs extracted from a takeoff orchestrator 202 response body. */
export interface OrchestratorIds {
  readonly lineItemId: string | undefined;
  readonly annotationGroupId: string | undefined;
}

/**
 * Extract typed IDs from the JSON body of a `POST /takeofforchestrators/...`
 * response. `id` is the canonical key; `lineItemId`/`estimateLineItemId` are
 * legacy fallbacks still emitted by some orchestrator versions.
 */
export function parseOrchestratorBody(body: Record<string, unknown>): OrchestratorIds {
  const rawId = body?.id ?? body?.lineItemId ?? body?.estimateLineItemId;
  const rawGroupId = body?.annotationGroupId;
  return {
    lineItemId: typeof rawId === 'string' && rawId ? rawId : undefined,
    annotationGroupId: typeof rawGroupId === 'string' && rawGroupId ? rawGroupId : undefined,
  };
}

/**
 * Try to parse a response body as JSON; returns `{}` on empty or non-JSON
 * 202 async responses where the body is intentionally absent.
 */
export async function tryParseOrchestratorJson(resp: { json(): Promise<unknown> }): Promise<Record<string, unknown>> {
  try {
    return (await resp.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}
