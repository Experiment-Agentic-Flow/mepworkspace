import type { APIRequestContext, APIResponse } from "@playwright/test";
import { randomUUID } from "crypto";
import type {
  ICreateEstimateRequest,
  IEstimate,
  IDeleteLineItemsRequest,
} from "../../Core/Configuration/types";

/**
 * API client for Estimate, Estimate Line Item, and Takeoff Orchestrator
 * resources hosted on the platform services host
 * (`https://<env>-services.trimbleplatform.ninja`).
 *
 * Mirrors the architecture of {@link ../Projects/Projects.Projects} — uses
 * Playwright's `APIRequestContext` so every request flows through test-level
 * retries, tracing, and HAR capture, and authenticates with the same Bearer
 * token saved by `auth.setup.ts` into `.auth/ProjectOwner.json`.
 *
 * Three product-side services share this host:
 *   - `/estimatedata`           — Estimate CRUD (create, get, delete).
 *   - `/estimatelineitem`       — Estimate Line Item CRUD.
 *   - `/takefforchestrators/takefforchestrator` — Saga orchestrator that owns
 *     atomic line-item delete (DELETE includes annotation cleanup, so the UI
 *     drives this rather than DELETE on the line-item service directly).
 *
 * Endpoint sources (all read directly from the product code so the test
 * payload shape matches the real UI traffic — see
 * `libs/shared/estimating/estimates/data-access/src/lib/services/estimate-data.service.ts`,
 * `libs/hcui/takeoff/estimate/data-access/src/lib/services/estimate-line-item.service.ts`,
 * `libs/hcui/takeoff/orchestrator/data-access/src/lib/services/takeoff-orchestrator.service.ts`).
 */
export class Estimates {
  private readonly request: APIRequestContext;
  private readonly bearerToken: string;
  private readonly platformServicesBaseUrl: string;

  /** Path prefix for the estimate-data microservice. */
  private readonly estimateDataPath = "/estimatedata";
  /** Path prefix for the takeoff orchestrator. */
  private readonly takeoffOrchestratorPath = "/takefforchestrators/takefforchestrator";

  constructor(
    request: APIRequestContext,
    bearerToken: string,
    platformServicesBaseUrl: string
  ) {
    this.request = request;
    this.bearerToken = bearerToken;
    this.platformServicesBaseUrl = platformServicesBaseUrl.replace(/\/$/, "");
  }

  /** Common headers added to every request. */
  private get authHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.bearerToken}`,
      "Content-Type": "application/json",
    };
  }

  /**
   * Asserts that the response has a 2xx status and returns it. Includes the
   * response body in the error message so failures point at the actual server
   * payload instead of just the status code.
   */
  private async assertOk(response: APIResponse, context: string): Promise<APIResponse> {
    if (!response.ok()) {
      const body = await response.text().catch(() => "<unreadable body>");
      const hint =
        response.status() === 401
          ? "\n[Hint] Bearer token has expired or the session was invalidated server-side. " +
            "Delete .auth/ProjectOwner.json and re-run, or set PLAYWRIGHT_FORCE_REAUTH=1."
          : "";
      throw new Error(
        `[Estimates API] ${context} failed with status ${response.status()}: ${body}${hint}`
      );
    }
    return response;
  }

  /**
   * Creates an Estimate via the orchestrator endpoint the UI uses for
   * "Create Estimate". The orchestrator handles project linkage, license
   * binding, and the saga workflow that the simpler `POST /v2/estimate` does
   * not.
   *
   * @param data - Orchestrator payload. The caller is responsible for
   *   building the inner `newEstimate` shape (region, industry,
   *   estimatorName, etc.) since those depend on the active customer's
   *   licensing.
   *
   * The orchestrator dispatches a saga and the POST returns a 200 with an
   * empty (or transient) body **before** the estimate is queryable. We
   * therefore:
   *   1. Send the POST and assert 2xx.
   *   2. If the body parses to an `IEstimate` with an id, return it.
   *   3. Otherwise poll `loadCustomerEstimates()` until an estimate with
   *      the requested name + projectId appears, or a 60 s saga deadline.
   *
   * This mirrors the SignalR-based readiness signal the UI gets from the
   * `createEstimateHub` (see `ESTIMATE_DATA_SAGA_HUB_HOST_URI_BASE` in
   * `libs/shared/estimating/estimates/tokens.ts`) — we just poll over HTTP
   * instead of opening a hub connection from the test.
   */
  async createEstimate(data: ICreateEstimateRequest): Promise<IEstimate> {
    const url = `${this.platformServicesBaseUrl}${this.estimateDataPath}/estimateorchestrator/estimate`;
    const response = await this.request.post(url, {
      headers: this.authHeaders,
      data,
    });
    await this.assertOk(
      response,
      `POST ${this.estimateDataPath}/estimateorchestrator/estimate`
    );

    // Try the synchronous shape first — if the saga ever starts returning
    // the new estimate inline we'll pick it up automatically.
    const body = (await response.text()).trim();
    console.log(
      `[Estimates API] POST /estimateorchestrator/estimate → ${response.status()}, ` +
        `body.length=${body.length}` +
        (body.length > 0 && body.length <= 500 ? `, body="${body}"` : "")
    );
    if (body.length > 0) {
      try {
        const parsed = JSON.parse(body) as Partial<IEstimate>;
        if (parsed && typeof parsed.id === "string" && parsed.id.length > 0) {
          return parsed as IEstimate;
        }
      } catch {
        // Body present but not the IEstimate shape — fall through to polling.
      }
    }

    return this.waitForEstimateByName(
      data.projectId,
      data.newEstimate.name as string
    );
  }

  /**
   * Poll the customer-wide estimate list until an entry matching `name` +
   * `projectId` appears, or a 90 s deadline elapses. We check both
   * `/estimate/list` (returns the full Estimate model the UI uses for the
   * Project Detail estimate grid) and `/estimateinfo/allEstimates` (the
   * lighter EstimateInfo list) on every iteration so a single missing
   * sync between the two stores does not falsely fail the test.
   */
  private async waitForEstimateByName(
    projectId: string,
    name: string
  ): Promise<IEstimate> {
    const estimateListUrl = `${this.platformServicesBaseUrl}${this.estimateDataPath}/estimate/list`;
    const allEstimatesUrl = `${this.platformServicesBaseUrl}${this.estimateDataPath}/estimateinfo/allEstimates`;
    const start = Date.now();
    const deadline = start + 90_000;
    let lastErr = "";
    let pollCount = 0;

    while (Date.now() < deadline) {
      pollCount++;
      for (const url of [estimateListUrl, allEstimatesUrl]) {
        try {
          const response = await this.request.get(url, {
            headers: this.authHeaders,
          });
          if (!response.ok()) {
            lastErr = `GET ${url} returned ${response.status()} on poll ${pollCount}.`;
            continue;
          }
          const list = (await response.json()) as readonly IEstimate[];
          const match = list.find(
            (e) => e?.name === name && e?.projectId === projectId
          );
          if (match) {
            console.log(
              `[Estimates API] Saga picked up new estimate after ${pollCount} polls ` +
                `(${Math.round((Date.now() - start) / 1000)}s) via ${url}.`
            );
            return match;
          }
          lastErr =
            `Estimate "${name}" not yet visible in ${url} ` +
            `(got ${list.length} entries on poll ${pollCount}).`;
        } catch (e) {
          lastErr = e instanceof Error ? e.message : String(e);
        }
      }
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }

    throw new Error(
      `[Estimates API] Estimate creation polling timed out after 90 s (${pollCount} polls). ` +
        `name="${name}", projectId="${projectId}". Last status: ${lastErr}`
    );
  }

  /**
   * Retrieves an Estimate by id. Useful as a smoke check before the UI
   * starts driving against the resource, and to extract server-side fields
   * (status, currency, etc.) when the test needs them.
   */
  async getEstimate(id: string): Promise<IEstimate> {
    const url = `${this.platformServicesBaseUrl}${this.estimateDataPath}/estimate/${encodeURIComponent(id)}`;
    const response = await this.request.get(url, { headers: this.authHeaders });
    await this.assertOk(response, `GET ${this.estimateDataPath}/estimate/${id}`);
    return (await response.json()) as IEstimate;
  }

  /**
   * Deletes an Estimate by id. Idempotent in practice — the worker-scoped
   * fixture calls this in teardown so any test failure that leaves an
   * estimate around still gets cleaned up.
   */
  async deleteEstimate(id: string): Promise<void> {
    const url = `${this.platformServicesBaseUrl}${this.estimateDataPath}/estimate/${encodeURIComponent(id)}`;
    const response = await this.request.delete(url, { headers: this.authHeaders });
    await this.assertOk(response, `DELETE ${this.estimateDataPath}/estimate/${id}`);
  }

  /**
   * Belt-and-suspenders cleanup: removes every Estimate inside a Project at
   * once. Used by the worker-scoped fixture as a backup when the per-test
   * estimate teardown may have raced or partially failed.
   */
  async deleteAllEstimatesForProject(projectId: string): Promise<void> {
    const url = `${this.platformServicesBaseUrl}${this.estimateDataPath}/estimate/project/${encodeURIComponent(projectId)}`;
    const response = await this.request.delete(url, { headers: this.authHeaders });
    await this.assertOk(response, `DELETE ${this.estimateDataPath}/estimate/project/${projectId}`);
  }

  /**
   * Removes one or more Estimate Line Items from an Estimate via the takeoff
   * orchestrator's saga. Mirrors the request shape the UI sends from
   * `TakeoffOrchestratorService.deleteTakeoff()`:
   *
   *   POST /takefforchestrators/takefforchestrator/delete
   *   {
   *     estimateLineItemIdList,
   *     annotationGroupIdList,
   *     estimateId,
   *     correlationId,    // fresh GUID, server-side de-dup
   *     transactionId     // optional — only set when the caller wants to
   *                       // tie the request to an existing saga (we don't)
   *   }
   *
   * Always include matching annotationGroupIdList entries (or an empty
   * array) so the saga can clean up linked annotations atomically.
   * @param estimateId - The owning Estimate id.
   * @param lineItemIds - One or more line item ids to delete.
   * @param annotationGroupIds - Annotation group ids linked to the line
   *   items (empty array when the line items have no graphical takeoff,
   *   which is the case for HON-38253's count-only items).
   */
  async deleteLineItems(
    estimateId: string,
    lineItemIds: readonly string[],
    annotationGroupIds: readonly string[] = []
  ): Promise<void> {
    if (lineItemIds.length === 0) return;
    const body: IDeleteLineItemsRequest = {
      estimateLineItemIdList: lineItemIds,
      annotationGroupIdList: annotationGroupIds,
      estimateId,
      correlationId: randomUUID(),
    };
    const url = `${this.platformServicesBaseUrl}${this.takeoffOrchestratorPath}/delete`;
    const response = await this.request.post(url, {
      headers: this.authHeaders,
      data: body,
    });
    await this.assertOk(response, `POST ${this.takeoffOrchestratorPath}/delete`);
  }

  /**
   * Convenience wrapper around {@link deleteLineItems} for the common
   * "delete one line item, no annotations" case Step 7 of HON-38253 needs.
   */
  async deleteLineItem(estimateId: string, lineItemId: string): Promise<void> {
    await this.deleteLineItems(estimateId, [lineItemId]);
  }
}
