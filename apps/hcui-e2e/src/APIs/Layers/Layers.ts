/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import type { APIRequestContext, APIResponse } from "@playwright/test";

/**
 * API client for the per-estimate **LayersTree** resource hosted on the
 * Trimble Connect Organisation API
 * (`https://org-api.<region>.stage.connect.trimble.com`).
 *
 * Why this client exists
 * ----------------------
 * When the HCUI "Create Estimate" wizard runs, the orchestrator at
 * `POST /estimatedata/estimateorchestrator/estimate` only creates the
 * estimate document itself. The wizard then issues a separate
 * `POST /v1/forests/MepLayersCustomerForest_<tenant>_<env>/trees` to
 * provision the per-estimate LayersTree before the user is routed into
 * `/estimate-takeoff`. The takeoff route resolver reads that tree
 * (`GET .../trees/LayersTree_<estimateId>`); if it 404s, the resolver's
 * `combineLatest(...) → take(1) → filter(...)` pipeline never emits and
 * the router silently cancels navigation — which is the exact failure
 * mode HON-38253 healer notes for orchestrator-API-seeded estimates.
 *
 * Replicating the wizard's POST from a worker-scoped fixture closes that
 * gap so test-seeded estimates behave identically to user-created ones
 * from the takeoff routing point of view.
 *
 * Endpoint shape captured live via a one-shot Playwright MCP network
 * probe during HON-38253 (the probe spec was deleted once the wizard
 * payload was captured — there is no surviving file in the workspace):
 *
 *   POST {orgApiBaseUrl}/v1/forests/{layersForestId}/trees
 *   Content-Type: application/json
 *   Authorization: Bearer <user token>
 *   {
 *     "type":   "MEP Estimation Layers",
 *     "name":   "LayersTree_<estimateId>",
 *     "id":     "LayersTree_<estimateId>",
 *     "policy": {
 *       "statements": [{
 *         "effect":    "Allow",
 *         "principal": "account:<tenant>",
 *         "action":    "*",
 *         "resource":  "*"
 *       }]
 *     }
 *   }
 *
 * Response (201 Created) returns the full tree document including
 * `createdAt`, `modifiedBy`, `_actions[]`, etc. — we keep it as
 * `unknown` because the fixture only needs the call to succeed, not
 * the body.
 */
export class Layers {
  private readonly request: APIRequestContext;
  private readonly bearerToken: string;
  private readonly orgApiBaseUrl: string;

  /**
   * Forest id template — the layers forest is keyed by tenant + env,
   * mirroring the WBS forest naming convention. Callers pass the
   * resolved id rather than (tenant, env) so the client stays oblivious
   * to environment naming rules.
   */
  private readonly layersForestId: string;

  constructor(
    request: APIRequestContext,
    bearerToken: string,
    orgApiBaseUrl: string,
    layersForestId: string
  ) {
    this.request = request;
    this.bearerToken = bearerToken;
    this.orgApiBaseUrl = orgApiBaseUrl.replace(/\/$/, "");
    this.layersForestId = layersForestId;
  }

  /** Auth + content-type headers applied to every request. */
  private get authHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.bearerToken}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    };
  }

  /**
   * Returns a 2xx response or throws with the server body so failures
   * point at the real cause instead of a bare status code.
   */
  private async assertOk(
    response: APIResponse,
    context: string
  ): Promise<APIResponse> {
    if (!response.ok()) {
      const body = await response.text().catch(() => "<unreadable body>");
      const hint =
        response.status() === 401
          ? "\n[Hint] Bearer token has expired or the session was invalidated " +
            "server-side. Delete .auth/ProjectOwner.json and re-run, or set " +
            "PLAYWRIGHT_FORCE_REAUTH=1."
          : "";
      throw new Error(
        `[Layers API] ${context} failed with status ${response.status()}: ${body}${hint}`
      );
    }
    return response;
  }

  /**
   * Builds the wizard-shaped payload for a given estimate id and tenant.
   * Extracted as a `static` public helper to keep the imperative
   * `createLayersTree` body short and to make the request shape
   * inspectable from the outside without sending an HTTP request.
   *
   * Today the e2e suite exercises this method indirectly via
   * `createLayersTree` — there is no unit-test infrastructure under
   * `apps/hcui-e2e` (Playwright e2e specs only), so the payload shape
   * is verified end-to-end by the `LayersTree_<estimateId>` 201 the
   * tree-create call produces. If a Jest/Vitest setup is added later,
   * this method's pure construction step is the obvious first
   * direct-assertion target — same input/output, no fixtures.
   */
  static buildLayersTreePayload(
    estimateId: string,
    tenant: string
  ): {
    type: string;
    name: string;
    id: string;
    policy: {
      statements: Array<{
        effect: "Allow";
        principal: string;
        action: string;
        resource: string;
      }>;
    };
  } {
    const treeId = `LayersTree_${estimateId}`;
    return {
      type: "MEP Estimation Layers",
      name: treeId,
      id: treeId,
      policy: {
        statements: [
          {
            effect: "Allow",
            principal: `account:${tenant}`,
            action: "*",
            resource: "*",
          },
        ],
      },
    };
  }

  /**
   * Creates the per-estimate LayersTree document inside the customer's
   * layers forest. **Not idempotent** — if the tree already exists the
   * server returns 4xx and this method throws. Callers that want
   * idempotent behaviour should probe via {@link getLayersTree} first
   * and skip this call when it returns non-null. The
   * `sharedTakeoffEstimate` fixture in `Fixtures/index` follows that
   * probe-then-create pattern explicitly.
   */
  async createLayersTree(
    estimateId: string,
    tenant: string
  ): Promise<void> {
    const url = `${this.orgApiBaseUrl}/v1/forests/${encodeURIComponent(
      this.layersForestId
    )}/trees`;
    const data = Layers.buildLayersTreePayload(estimateId, tenant);
    const response = await this.request.post(url, {
      headers: this.authHeaders,
      data,
    });
    await this.assertOk(
      response,
      `POST /v1/forests/${this.layersForestId}/trees (LayersTree_${estimateId})`
    );
  }

  /**
   * Probes the per-estimate LayersTree. Returns the parsed body on
   * 2xx, `null` ONLY on 404, or throws on any other status (including
   * a 2xx whose body is not valid JSON). Used by tests to assert the
   * tree is in place before driving the UI takeoff dblclick, and to
   * skip the `createLayersTree` call when the tree was already
   * provisioned by an earlier saga step.
   *
   * Return type is `Record<string, unknown> | null` — not
   * `unknown | null` — because `null` is assignable to `unknown` and
   * the union would collapse to plain `unknown`, leaving callers
   * without a nullability contract. The body shape is otherwise
   * opaque to this client (the fixture only branches on
   * present-vs-absent), so the value type stays as a generic record.
   */
  async getLayersTree(
    estimateId: string
  ): Promise<Record<string, unknown> | null> {
    const url = `${this.orgApiBaseUrl}/v1/forests/${encodeURIComponent(
      this.layersForestId
    )}/trees/LayersTree_${encodeURIComponent(estimateId)}`;
    const response = await this.request.get(url, {
      headers: this.authHeaders,
    });
    if (response.status() === 404) return null;
    await this.assertOk(
      response,
      `GET /v1/forests/${this.layersForestId}/trees/LayersTree_${estimateId}`
    );
    // Distinguish "tree absent" (404 above) from "tree present but the
    // server returned an unreadable body". The fixture treats `null`
    // here as "create the tree", so returning null on a 2xx + bad JSON
    // would cause a subsequent `createLayersTree` call to fail with a
    // misleading "tree already exists" error rather than the actual
    // contract violation. Re-throw so the root cause is obvious.
    try {
      return (await response.json()) as Record<string, unknown>;
    } catch (e) {
      throw new Error(
        `[Layers API] GET /v1/forests/${this.layersForestId}/trees/LayersTree_${estimateId} ` +
          `returned ${response.status()} but the body was not valid JSON: ` +
          `${e instanceof Error ? e.message : String(e)}`
      );
    }
  }
}
