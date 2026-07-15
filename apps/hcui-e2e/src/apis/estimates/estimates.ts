import type { APIRequestContext, APIResponse } from "@playwright/test";
import { randomUUID } from "crypto";
import type {
  ICreateEstimateRequest,
  IEstimate,
  IDeleteLineItemsRequest,
} from "../../core/configuration/types";

/**
 * API client for Estimate, Estimate Line Item, and Takeoff Orchestrator
 * resources hosted on the Estimates / MEP Platform Services host
 * (`https://<env>-services.trimbleplatform.ninja`).
 *
 * Mirrors the architecture of {@link ../Projects/Projects.Projects} — uses
 * Playwright's `APIRequestContext` so every request flows through test-level
 * retries, tracing, and HAR capture, and authenticates with the same Bearer
 * token saved into `.auth/ProjectOwner.json` by `global-setup.ts` (initial
 * login) and re-written by the worker-scoped `loggedInContext` fixture.
 *
 * Three product-side services share this host:
 *   - `/estimatedata`           — Estimate CRUD (create, get, delete).
 *   - `/estimatelineitem`       — Estimate Line Item CRUD.
 *   - `/takeofforchestrators/takeofforchestrator` — Saga orchestrator that owns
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
  private readonly apiBaseUrl: string;

  /** Path prefix for the estimate-data microservice. */
  private readonly estimateDataPath = "/estimatedata";
  /** Path prefix for the takeoff orchestrator. */
  private readonly takeoffOrchestratorPath = "/takeofforchestrators/takeofforchestrator";

  constructor(
    request: APIRequestContext,
    bearerToken: string,
    apiBaseUrl: string
  ) {
    this.request = request;
    this.bearerToken = bearerToken;
    // Strip trailing slash so path concatenation is consistent.
    this.apiBaseUrl = apiBaseUrl.replace(/\/$/, "");
  }

  /** Expose the bearer token for helper classes that need to call other domains. */
  public get token(): string {
    return this.bearerToken;
  }

  /**
   * Common headers added to every POST/GET request.
   *
   * The `x-application: mep` header is required by the nginx/API Gateway
   * layer for the platform services endpoints — without it some routes
   * 404 because the gateway can't dispatch to the correct backend.
   */
  private get authHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.bearerToken}`,
      "Content-Type": "application/json",
      "x-application": "mep",
    };
  }

  /**
   * Headers for DELETE requests. Mirrors the headers the HCUI app sends from
   * `EstimatesService.deleteEstimate` (and the `page.evaluate` call in
   * `create-estimate.spec.ts`): a bare Authorization + `x-application` +
   * Accept, with NO Content-Type. DELETE has no request body, so omitting
   * Content-Type keeps the request shape identical to the production call —
   * if the gateway ever starts rejecting requests with a stray
   * `Content-Type: application/json` on bodyless DELETEs the tests will
   * still match production behaviour.
   *
   * Limitation: this is observational, not contractual — the gateway's
   * documented behaviour for Content-Type on DELETE has not been verified.
   * If a future regression points at this header set, re-add
   * `Content-Type: application/json` and re-test against the real backend.
   */
  private get deleteHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.bearerToken}`,
      "x-application": "mep",
      Accept: "application/json, text/plain, */*",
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
    const url = `${this.apiBaseUrl}${this.estimateDataPath}/estimateorchestrator/estimate`;
    const response = await this.request.post(url, {
      headers: this.authHeaders,
      data,
      // Same rationale as `Projects.createProject` — the platform
      // services host is intermittently slow and the inherited 10 s
      // `actionTimeout` is too tight on normal-load Stage days. The
      // 90 s saga-deadline poll downstream of this POST gives the
      // create itself enough headroom even when the request takes
      // 20-30 s.
      timeout: 60_000,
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

    const fromList = await this.waitForEstimateByName(
      data.projectId,
      data.newEstimate.name,
      data.isNewProject === true
    );
    // The LIST endpoint sometimes catches up before the DETAIL endpoint
    // (`GET /estimate/{id}`) becomes 200. The UI's `loadAndSelectEstimate`
    // → `loadAndSelectEstimateSuccess` → `navigateFromEstimateSelectedToDrawings$`
    // chain pivots on that DETAIL call, so a freshly-saga'd estimate is
    // visible in the grid yet a dblclick (or any programmatic dispatch
    // through the facade) is silently dropped because `getEstimate(id)`
    // 404s server-side. Wait until the DETAIL endpoint is hot before we
    // hand the estimate back, so the UI dispatch path is reliable.
    const detail = await this.waitForEstimateDetail(
      fromList.id,
      data.isNewProject === true
    );

    // When `isNewProject: true`, the saga creates the Project asynchronously
    // and back-fills `projectId` on the estimate AFTER the LIST projection
    // has already exposed the row. The DETAIL endpoint is the source of
    // truth for the populated projectId, so prefer it when available so the
    // caller can drive the project lifecycle (e.g. cleanup) deterministically.
    if (
      detail &&
      typeof detail.projectId === "string" &&
      detail.projectId.length > 0
    ) {
      return { ...fromList, ...detail } as IEstimate;
    }
    return fromList;
  }

  /**
   * Polls `GET /estimatedata/estimate/{id}` until it returns 200 OK (and,
   * when `requireProjectId` is true, until the response carries a populated
   * `projectId`) or a 90 s deadline elapses. The estimate-data saga
   * sometimes lags the `/estimate/list` projection — the LIST endpoint is
   * fed by a denormalised read model that the saga refreshes before the
   * per-id projection is materialised. Test runs that proceed straight
   * into the UI as soon as the LIST shows the new row hit a window where
   * double-clicking the estimate's grid row dispatches
   * `loadAndSelectEstimate(id)`, the effect makes a `getEstimate(id)`
   * HTTP call, the call 404s, and the orchestration effect therefore
   * never fires `router.navigate(['drawings'])`. The row stays
   * `[selected]` and the test times out on `waitForURL`. Probing the
   * DETAIL endpoint here closes that race deterministically.
   *
   * When `requireProjectId` is true (the create call used
   * `isNewProject: true`), the orchestrator returns a 2xx with the saga's
   * provisional estimate document, but the linked Project is created in a
   * follow-up saga step that asynchronously back-fills
   * `estimate.projectId`. Returning before that field is populated leaves
   * the caller without a key it needs to clean the resource up, so we
   * keep polling until the DETAIL response actually carries a non-empty
   * `projectId`.
   *
   * @returns the parsed estimate body once the deadline-or-condition
   *   loop exits successfully, or `null` when the response cannot be
   *   parsed as JSON. The caller is responsible for merging anything it
   *   needs into the prior LIST snapshot.
   */
  private async waitForEstimateDetail(
    id: string,
    requireProjectId: boolean = false
  ): Promise<IEstimate | null> {
    const url = `${this.apiBaseUrl}${this.estimateDataPath}/estimate/${encodeURIComponent(id)}`;
    const start = Date.now();
    const deadline = start + 90_000;
    let pollCount = 0;
    let lastStatus = 0;
    let lastBodyHadProjectId = false;

    while (Date.now() < deadline) {
      pollCount++;
      try {
        const response = await this.request.get(url, {
          headers: this.authHeaders,
        });
        lastStatus = response.status();
        if (response.ok()) {
          let parsed: IEstimate | null = null;
          try {
            parsed = (await response.json()) as IEstimate;
          } catch (jsonErr) {
            // 2xx + unreadable body is unexpected — the saga normally
            // returns either 404 (still hydrating) or a parseable
            // estimate document. Warn so the case is visible in CI
            // logs rather than silently feeding `null` to the caller,
            // which would then make a forward-progress decision on
            // an absent projectId.
            console.warn(
              `[Estimates API] DETAIL endpoint returned ${response.status()} but ` +
                `the body was not valid JSON on poll ${pollCount}: ` +
                `${jsonErr instanceof Error ? jsonErr.message : String(jsonErr)}. ` +
                `Treating as not-yet-ready and continuing to poll.`
            );
            parsed = null;
          }
          const projectIdReady =
            parsed != null &&
            typeof parsed.projectId === "string" &&
            parsed.projectId.length > 0;
          lastBodyHadProjectId = projectIdReady;

          if (!requireProjectId || projectIdReady) {
            console.log(
              `[Estimates API] DETAIL endpoint ready after ${pollCount} polls ` +
                `(${Math.round((Date.now() - start) / 1000)}s) — ${url}` +
                (requireProjectId ? `, projectId="${parsed?.projectId}"` : "") +
                `.`
            );
            return parsed;
          }
        }
      } catch {
        // ignore — retry until deadline
      }
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }

    throw new Error(
      `[Estimates API] DETAIL endpoint never reached the required state after 90 s ` +
        `(${pollCount} polls, last status: ${lastStatus}, ` +
        `lastBodyHadProjectId=${lastBodyHadProjectId}, requireProjectId=${requireProjectId}). ` +
        `id="${id}". The saga finished updating the LIST projection but the per-id ` +
        `projection ${requireProjectId ? "never back-filled projectId" : "is not catching up"}.`
    );
  }

  /**
   * Poll the customer-wide estimate list until an entry matching `name`
   * (and, when supplied, `projectId`) appears, or a 90 s deadline elapses.
   * We check both `/estimate/list` (returns the full Estimate model the UI
   * uses for the Project Detail estimate grid) and
   * `/estimateinfo/allEstimates` (the lighter EstimateInfo list) on every
   * iteration so a single missing sync between the two stores does not
   * falsely fail the test.
   *
   * When `nameOnly` is true (the create call used `isNewProject: true` and
   * the saga is generating the project on the fly), the match ignores
   * `projectId` because the orchestrator has not yet returned an id we can
   * look up by. The estimate name is unique per worker invocation
   * (suffixed with a random run id by the caller), so name-only matching
   * is safe here.
   */
  private async waitForEstimateByName(
    projectId: string | undefined,
    name: string,
    nameOnly: boolean = false
  ): Promise<IEstimate> {
    const estimateListUrl = `${this.apiBaseUrl}${this.estimateDataPath}/estimate/list`;
    const allEstimatesUrl = `${this.apiBaseUrl}${this.estimateDataPath}/estimateinfo/allEstimates`;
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
          // Guard against the API switching to a paginated envelope
          // (`{ items: [...], total: N }`) or returning an error shape
          // on a 2xx. Without this, `list.find` would throw a generic
          // TypeError, the outer catch would silently re-enter the
          // poll loop, and the test would emit a misleading "estimate
          // not visible" timeout 90 s later instead of the actual
          // shape change.
          const parsed = (await response.json()) as unknown;
          if (!Array.isArray(parsed)) {
            lastErr =
              `GET ${url} returned a non-array body on poll ${pollCount} ` +
              `(typeof=${typeof parsed}). The endpoint contract may have ` +
              `changed to a paginated envelope.`;
            continue;
          }
          const list = parsed as readonly IEstimate[];
          const match = list.find((e) => {
            if (e?.name !== name) return false;
            return nameOnly ? true : e?.projectId === projectId;
          });
          if (match) {
            console.log(
              `[Estimates API] Saga picked up new estimate after ${pollCount} polls ` +
                `(${Math.round((Date.now() - start) / 1000)}s) via ${url}` +
                (nameOnly
                  ? ` (matched on name only — isNewProject=true)`
                  : "") +
                `.`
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
        `name="${name}", projectId="${projectId}", nameOnly=${nameOnly}. ` +
        `Last error: ${lastErr}`
    );
  }

  /**
   * Fetches every estimate visible to the authenticated user from the
   * lightweight `/estimateinfo/allEstimates` endpoint (same source the All
   * Estimates page grid loads from).
   *
   * Returns an empty array instead of throwing on network / non-2xx errors —
   * callers in best-effort cleanup paths (global-setup purge) should not abort
   * the whole setup phase because of a transient 5xx.
   */
  async listAllEstimates(): Promise<IEstimate[]> {
    const url = `${this.apiBaseUrl}${this.estimateDataPath}/estimateinfo/allEstimates`;
    const response = await this.request.get(url, { headers: this.authHeaders });
    // Throw on any non-2xx so callers (purge utilities, global-setup) see the
    // real error rather than silently receiving an empty list. A 401 here
    // almost always means the bearer token has expired — the error message
    // surfaces that clearly so the operator knows to refresh auth state.
    await this.assertOk(response, `GET ${this.estimateDataPath}/estimateinfo/allEstimates`);
    const parsed = (await response.json()) as unknown;
    // Handle both plain-array (current format) and paginated-envelope formats.
    // The `create-estimate.spec.ts` response handler already accounts for
    // `{ data: [...] }` — keep this in sync if the envelope key ever changes.
    let result: IEstimate[];
    if (Array.isArray(parsed)) {
      result = parsed as IEstimate[];
    } else if (parsed && typeof parsed === 'object') {
      const env = parsed as Record<string, unknown>;
      const inner = env['data'] ?? env['items'] ?? env['estimates'];
      if (Array.isArray(inner)) {
        result = inner as IEstimate[];
      } else {
        console.warn(
          `[Estimates API] listAllEstimates: unexpected response shape ` +
            `(typeof=${typeof parsed}, keys=${Object.keys(env).join(',')}).`
        );
        result = [];
      }
    } else {
      console.warn(
        `[Estimates API] listAllEstimates: unexpected response shape ` +
          `(typeof=${typeof parsed}). Returning empty list.`
      );
      result = [];
    }
    console.log(`[Estimates API] listAllEstimates: returned ${result.length} estimate(s).`);
    return result;
  }

  /**
   * Retrieves an Estimate by id. Useful as a smoke check before the UI
   * starts driving against the resource, and to extract server-side fields
   * (status, currency, etc.) when the test needs them.
   */
  async getEstimate(id: string): Promise<IEstimate> {
    const url = `${this.apiBaseUrl}${this.estimateDataPath}/estimate/${encodeURIComponent(id)}`;
    const response = await this.request.get(url, { headers: this.authHeaders });
    await this.assertOk(response, `GET ${this.estimateDataPath}/estimate/${id}`);
    return (await response.json()) as IEstimate;
  }

  /**
   * Deletes an Estimate by id. Idempotent in practice — the worker-scoped
   * fixture calls this in teardown so any test failure that leaves an
   * estimate around still gets cleaned up.
   *
   * Token type: **access token** (`token.accessToken` from `mepauthenticate`).
   * Confirmed against `DELETE /estimatedata/estimate/{id}` — the endpoint
   * accepts the access token and returns HTTP 200 on success. Do NOT use
   * the ID token here; `deleteestimateorchestrator` (a different, unused
   * endpoint) was the source of the ID-token requirement rumour.
   *
   * @param id - The server-assigned estimate identifier.
   */
  async deleteEstimate(id: string): Promise<void> {
    const url = `${this.apiBaseUrl}${this.estimateDataPath}/estimate/${encodeURIComponent(id)}`;
    const response = await this.request.delete(url, {
      headers: this.deleteHeaders,
    });
    await this.assertOk(response, `DELETE ${this.estimateDataPath}/estimate/${id}`);
  }

  /**
   * Belt-and-suspenders cleanup: removes every Estimate inside a Project at
   * once. Used by the worker-scoped fixture as a backup when the per-test
   * estimate teardown may have raced or partially failed.
   *
   * **No in-class prod guard.** This is a bulk-destructive DELETE that
   * wipes an entire project's worth of estimates. The non-prod-host
   * check lives in the fixture layer (`assertNonProdHost` in
   * `fixtures/index`), not in this client. If you call this method
   * from anywhere outside the fixture graph (utility scripts,
   * one-shot cleanup helpers, etc.) you MUST gate it on a non-prod
   * host check yourself — there is no backstop here.
   */
  async deleteAllEstimatesForProject(projectId: string): Promise<void> {
    const url = `${this.apiBaseUrl}${this.estimateDataPath}/estimate/project/${encodeURIComponent(projectId)}`;
    const response = await this.request.delete(url, {
      headers: this.deleteHeaders,
    });
    await this.assertOk(response, `DELETE ${this.estimateDataPath}/estimate/project/${projectId}`);
  }

  /**
   * Removes one or more Estimate Line Items from an Estimate via the takeoff
   * orchestrator's saga. Mirrors the request shape the UI sends from
   * `TakeoffOrchestratorService.deleteTakeoff()`:
   *
   *   POST /takeofforchestrators/takeofforchestrator/delete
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
    const url = `${this.apiBaseUrl}${this.takeoffOrchestratorPath}/delete`;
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

  /**
   * Fetches the child components of an assembly line item from
   * `GET /estimatelineitem/v1/{estimateId}/assemblies/{assemblyLineItemId}`.
   *
   * Used by graphical-assembly-takeoff.spec.ts to compare audit-trail
   * detail-grid rows against the API response without relying on
   * `page.waitForResponse()`, which is unreliable when DevExtreme reuses
   * its in-memory DataSource on re-expand (no new network request fires).
   *
   * @param estimateId - The parent estimate id.
   * @param assemblyLineItemId - The parent assembly line item id.
   * @returns Array of child assembly items (typed as `unknown[]` — callers
   *   should narrow as needed for their assertions).
   */
  async getAssemblyContents(estimateId: string, assemblyLineItemId: string): Promise<unknown[]> {
    const url = `${this.apiBaseUrl}/estimatelineitem/v1/${encodeURIComponent(estimateId)}/assemblies/${encodeURIComponent(assemblyLineItemId)}`;
    const response = await this.request.get(url, {
      headers: this.authHeaders,
    });
    await this.assertOk(
      response,
      `GET /estimatelineitem/v1/{estimateId}/assemblies/{assemblyLineItemId}`
    );
    const body = await response.json() as { components?: unknown[] } | unknown[];
    // The endpoint returns { header: {...}, components: [...] }
    if (Array.isArray(body)) return body;
    if (body && typeof body === 'object' && 'components' in body && Array.isArray((body as { components?: unknown[] }).components)) {
      return (body as { components: unknown[] }).components;
    }
    return [];
  }

  /**
   * Fetches audit trail rows for an estimate via
   * `GET /estimatelineitem/v1/{estimateId}/view/audit-trail`.
   *
   * Returns the raw DevExtreme DataSource response. The server uses
   * AspNetData, so the response is `{ data: [...], totalCount: N }` when
   * `requireTotalCount=true` is passed, or a plain array otherwise.
   * We request up to 500 rows to cover shared estimates with accumulated history.
   *
   * Used by graphical-assembly-takeoff.spec.ts to resolve the line item `id`
   * of a newly committed row without relying on the orchestrator POST body
   * (which returns an empty `{}` for the graphical assembly saga).
   *
   * @param estimateId - The estimate whose audit trail to fetch.
   * @returns Array of audit trail row objects. Each row has an `id` field (the
   *   line item id, which is the DevExtreme DataSource key).
   */
  async getAuditTrailItems(estimateId: string): Promise<unknown[]> {
    // The server caps `take` at 100. Paginate until all rows are collected.
    const PAGE_SIZE = 100;
    const all: unknown[] = [];
    let skip = 0;

    while (true) {
      const params = new URLSearchParams({
        estimateId,
        skip: String(skip),
        take: String(PAGE_SIZE),
        requireTotalCount: "false",
      });
      const url =
        `${this.apiBaseUrl}/estimatelineitem/v1/` +
        `${encodeURIComponent(estimateId)}/view/audit-trail?${params.toString()}`;
      const response = await this.request.get(url, {
        headers: this.authHeaders,
      });
      await this.assertOk(
        response,
        `GET /estimatelineitem/v1/${estimateId}/view/audit-trail`
      );
      const body = (await response.json()) as unknown;
      let page: unknown[];
      if (Array.isArray(body)) {
        page = body;
      } else if (body && typeof body === "object" && "data" in body) {
        const d = (body as { data: unknown }).data;
        page = Array.isArray(d) ? d : [];
      } else {
        page = [];
      }
      all.push(...page);
      // Stop when this page was not full (no more rows).
      if (page.length < PAGE_SIZE) break;
      skip += PAGE_SIZE;
    }

    return all;
  }
}
