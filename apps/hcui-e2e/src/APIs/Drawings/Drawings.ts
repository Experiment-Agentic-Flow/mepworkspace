/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import type { APIRequestContext, APIResponse } from "@playwright/test";
import type {
  IBeginConversionRequest,
  ICreateScaleRequest,
  IDocumentToConvert,
  IDrawing,
  INewUploadEntry,
  IScale,
} from "../../Core/Configuration/types";
import { DRAWING_STATUS_COMPLETE } from "../../Core/Configuration/types";

/**
 * API client for the Drawings + Conversion + Scales surfaces hosted on
 * the MEP Platform Services host (`https://<env>-services.trimbleplatform.ninja`).
 *
 * Why this client exists
 * ----------------------
 * The Graphical Takeoff feature requires test estimates to carry a
 * **converted, scale-calibrated** drawing before any canvas-side
 * annotation work is possible. Replicating the front-end flow from
 * `libs/shared/estimating/drawings/data-access/...` over HTTP gives us
 * an API-driven path that runs once per environment in
 * `Drawing.seed.spec.ts`, producing the single shared drawing-bearing
 * estimate that every graphical takeoff test reuses via the
 * `sharedDrawingTakeoffEstimate` fixture. The fixture itself only
 * READS via this client (drawing-list + scale verification); the
 * heavy upload + convert + calibrate pipeline lives in the seed.
 *
 * Three product-side services share the same host (matching the
 * Estimates client's `/estimatedata` + `/estimatelineitem` +
 * `/takeofforchestrators` consolidation):
 *
 *   - `/drawings`              — Drawings CRUD + scale patch + document
 *                                registration (`saveDocumentToConvert`).
 *   - `/conversion`            — Trimble Conversion service: presigned
 *                                upload URLs + convert-begin.
 *   - `/drawings/scales`       — Scales CRUD (the Scales API is mounted
 *                                under `/drawings` on the host but uses
 *                                a distinct HTTP contract).
 *
 * Endpoint paths verified against:
 *   - `libs/shared/estimating/drawings/data-access/src/lib/services/drawings.service.ts`
 *   - `libs/shared/estimating/drawings/data-access/src/lib/services/trimble-conversion.service.ts`
 *   - `libs/shared/estimating/drawing-scales/data-access/src/lib/services/scales.service.ts`
 *   - `libs/shared/estimating/drawings/tokens.ts` (DRAWINGS_BASE_URI / CONVERSION_BASE_URI)
 *
 * Authentication
 * --------------
 * All requests use the same Bearer token saved into `.auth/ProjectOwner.json`
 * by `global-setup.ts`, EXCEPT the presigned PUT to the upload URL
 * returned by `/conversion/convert/upload`. That URL is single-use and
 * carries its own signature on the query string — the backend rejects
 * requests with both a signed URL and an `Authorization` header.
 * `putBlobToPresignedUrl` strips the auth header for that one call.
 */
export class Drawings {
  private readonly request: APIRequestContext;
  private readonly bearerToken: string;
  private readonly apiBaseUrl: string;

  /** Path prefix for the drawings microservice. */
  private readonly drawingsPath = "/drawings";
  /** Path prefix for the Trimble Conversion service. */
  private readonly conversionPath = "/conversion";
  /** Path for the Scales sub-resource (mounted under /drawings on the host). */
  private readonly scalesPath = "/drawings/scales";

  constructor(
    request: APIRequestContext,
    bearerToken: string,
    apiBaseUrl: string
  ) {
    this.request = request;
    this.bearerToken = bearerToken;
    this.apiBaseUrl = apiBaseUrl.replace(/\/$/, "");
  }

  /**
   * Common headers added to every authenticated POST/GET/PUT/PATCH.
   *
   * `x-application: mep` is required by the API gateway for the platform
   * services endpoints — without it some routes 404 because the gateway
   * can't dispatch to the correct backend. Same rationale as
   * `Estimates.authHeaders`.
   */
  private get authHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.bearerToken}`,
      "Content-Type": "application/json",
      "x-application": "mep",
    };
  }

  /** DELETE-shaped headers: no Content-Type, mirrors Estimates.deleteHeaders. */
  private get deleteHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.bearerToken}`,
      "x-application": "mep",
      Accept: "application/json, text/plain, */*",
    };
  }

  /**
   * Asserts that the response has a 2xx status and returns it. Mirrors
   * `Estimates.assertOk` — keeps the failure log format consistent across
   * API clients so log greps for `[Drawings API]` find every Drawings
   * failure regardless of which endpoint produced it.
   */
  private async assertOk(
    response: APIResponse,
    context: string
  ): Promise<APIResponse> {
    if (!response.ok()) {
      const body = await response.text().catch(() => "<unreadable body>");
      const hint =
        response.status() === 401
          ? "\n[Hint] Bearer token has expired or the session was invalidated server-side. " +
            "Delete .auth/ProjectOwner.json and re-run, or set PLAYWRIGHT_FORCE_REAUTH=1."
          : "";
      throw new Error(
        `[Drawings API] ${context} failed with status ${response.status()}: ${body}${hint}`
      );
    }
    return response;
  }

  // ---------------------------------------------------------------------------
  // /conversion — presigned upload + convert-begin
  // ---------------------------------------------------------------------------

  /**
   * Allocates `count` presigned upload slots on the Trimble Conversion
   * service. Each entry carries a `uploadUrl` (single-use, signed
   * directly by S3/blob-storage) and a `drawingId` (the backend has
   * already reserved this id and will associate the uploaded blob with
   * it on the `saveDocumentToConvert` + `beginConversion` calls).
   *
   * Mirrors `TrimbleConversionService.getNewUploads` in
   * `libs/shared/estimating/drawings/data-access/src/lib/services/trimble-conversion.service.ts:38-42`.
   */
  async getNewUploads(count: number): Promise<INewUploadEntry[]> {
    if (count < 1) {
      throw new Error(
        `[Drawings API] getNewUploads requires count >= 1; got ${count}.`
      );
    }
    const url = `${this.apiBaseUrl}${this.conversionPath}/convert/upload?count=${count}`;
    const response = await this.request.get(url, {
      headers: this.authHeaders,
      timeout: 60_000,
    });
    await this.assertOk(response, `GET ${this.conversionPath}/convert/upload`);
    const parsed = (await response.json()) as unknown;
    if (!Array.isArray(parsed) || parsed.length !== count) {
      throw new Error(
        `[Drawings API] getNewUploads expected an array of ${count} entries; ` +
          `got: ${JSON.stringify(parsed).substring(0, 500)}.`
      );
    }
    return parsed as INewUploadEntry[];
  }

  /**
   * PUTs `blob` to the presigned `uploadUrl` returned by
   * {@link getNewUploads}. This call MUST NOT include an
   * Authorization header — the upload URL is already signed and the
   * backend rejects mixed-auth requests.
   *
   * Mirrors `TrimbleConversionService.uploadFile` in
   * `libs/shared/estimating/drawings/data-access/src/lib/services/trimble-conversion.service.ts:67-71`.
   *
   * @param uploadUrl - Single-use presigned URL.
   * @param blob - Raw file bytes (typically a PDF).
   * @param contentType - MIME type for the blob; "application/pdf" by
   *   default. The frontend leaves this as the browser-inferred default,
   *   so we keep the e2e client conservative and send the explicit type.
   */
  async putBlobToPresignedUrl(
    uploadUrl: string,
    blob: Buffer,
    contentType: string = "application/pdf"
  ): Promise<void> {
    const response = await this.request.put(uploadUrl, {
      data: blob,
      headers: {
        "Content-Type": contentType,
      },
      // The presigned PUT to blob storage can be slow on first
      // request — the conversion service spins up cold storage
      // accounts on demand. 90s mirrors the createEstimate
      // saga-deadline budget.
      timeout: 90_000,
    });
    if (!response.ok()) {
      const body = await response.text().catch(() => "<unreadable body>");
      throw new Error(
        `[Drawings API] PUT to presigned upload URL failed with status ` +
          `${response.status()}: ${body.substring(0, 500)}. ` +
          `uploadUrl host=${new URL(uploadUrl).host}.`
      );
    }
  }

  /**
   * Registers the uploaded blob as a `DocumentToConvert` against the
   * estimate. Mirrors `DrawingsService.saveDocumentToConvert` in
   * `libs/shared/estimating/drawings/data-access/src/lib/services/drawings.service.ts:33-35`.
   *
   * Must be called AFTER {@link putBlobToPresignedUrl} but BEFORE
   * {@link beginConversion}. The product code dispatches this as the
   * callback fired per-file from `TrimbleConversionService.uploadFiles`
   * (see `drawings.facade.ts:208-235`).
   */
  async saveDocumentToConvert(doc: IDocumentToConvert): Promise<void> {
    const url = `${this.apiBaseUrl}${this.drawingsPath}/document`;
    const response = await this.request.put(url, {
      headers: this.authHeaders,
      data: doc,
      timeout: 60_000,
    });
    await this.assertOk(response, `PUT ${this.drawingsPath}/document`);
    const responseBody = await response.text().catch(() => "<unreadable>");
    console.log(
      `[Drawings API] PUT ${this.drawingsPath}/document → ${response.status()}, ` +
        `body=${responseBody.substring(0, 500) || "<empty>"}`
    );
  }

  /**
   * Begins the conversion job on the Trimble Conversion service. The
   * call returns synchronously (the platform queues the job); the
   * actual conversion completes asynchronously and is observable via
   * {@link listDrawingsForEstimate} / {@link pollUntilNewDrawingComplete}.
   *
   * Mirrors `TrimbleConversionService.begin` in
   * `libs/shared/estimating/drawings/data-access/src/lib/services/trimble-conversion.service.ts:44-65`.
   */
  async beginConversion(req: IBeginConversionRequest): Promise<void> {
    const url = `${this.apiBaseUrl}${this.conversionPath}/convert/begin`;
    const response = await this.request.post(url, {
      headers: this.authHeaders,
      data: req,
      timeout: 60_000,
    });
    await this.assertOk(response, `POST ${this.conversionPath}/convert/begin`);
    const responseBody = await response.text().catch(() => "<unreadable>");
    console.log(
      `[Drawings API] POST ${this.conversionPath}/convert/begin → ${response.status()}, ` +
        `body=${responseBody.substring(0, 500) || "<empty>"}`
    );
  }

  // ---------------------------------------------------------------------------
  // /drawings — list, scale patch, delete
  // ---------------------------------------------------------------------------

  /**
   * Lists drawings attached to `estimateId`. Used both by the seed (to
   * poll for conversion completion) and by the smoke test's fixture
   * (to verify the COPY operation actually carried the drawing across).
   *
   * `includePreviousVersions=false` mirrors the front-end's default for
   * the takeoff route — versioning is tracked separately by the
   * Version Drawings hub and is not relevant to the graphical takeoff
   * smoke path.
   */
  async listDrawingsForEstimate(estimateId: string): Promise<IDrawing[]> {
    const url =
      `${this.apiBaseUrl}${this.drawingsPath}/drawing/list/` +
      `${encodeURIComponent(estimateId)}?includePreviousVersions=false`;
    const response = await this.request.get(url, {
      headers: this.authHeaders,
      timeout: 60_000,
    });
    await this.assertOk(
      response,
      `GET ${this.drawingsPath}/drawing/list/${estimateId}`
    );
    const parsed = (await response.json()) as unknown;
    if (!Array.isArray(parsed)) {
      throw new Error(
        `[Drawings API] listDrawingsForEstimate expected an array; got ` +
          `${typeof parsed}. The endpoint may have switched to a paginated ` +
          `envelope.`
      );
    }
    return parsed as IDrawing[];
  }

  /**
   * Polls {@link listDrawingsForEstimate} every ~2 s until the drawing
   * matching `drawingId` reaches `status === Complete` (`2` from
   * `StatusType`), or `deadlineMs` elapses.
   *
   * Cold-conversion of even a minimal placeholder PDF on Stage takes
   * ~30-90 s; the seed should pass `deadlineMs >= 300_000` (5 min) to
   * leave headroom for slow days.
   *
   * @returns the {@link IDrawing} once it's ready.
   * @throws if the deadline elapses or the drawing never appears in
   *   the list (the saga may have failed silently — the error message
   *   includes the last-seen list snapshot to aid diagnosis).
   */
  /**
   * Polls the drawing list for a drawing **not present in the
   * baseline** to reach `status === Complete`. Returns that drawing.
   *
   * Why this signature and not `pollUntilDrawingReady(estimateId, drawingId, ...)`
   * ----------------------------------------------------------------------------
   * The `drawingId` returned by `getNewUploads()` is a **conversion
   * slot token** (format: `mep-{tenant}-{guid}`), not the canonical
   * `Drawing.id` that ends up attached to the estimate after the
   * saga runs. The backend allocates a separate UUID for the
   * `Drawing` entity and notifies the front-end of the pairing via a
   * SignalR `drawingCreated` event (see
   * `libs/shared/estimating/drawings/data-access/src/lib/services/notifications-dotnet-core.service.ts:38-50`).
   * Without a SignalR subscription, an e2e seed has no direct way to
   * map slot-id → drawing-id, so we instead use a baseline-diff
   * strategy: capture the list before upload (typically empty for a
   * freshly-created estimate), then poll for the FIRST new drawing
   * whose status reaches Complete.
   *
   * @param estimateId - The estimate the new drawing should land on.
   * @param baselineIds - Drawing ids that existed BEFORE the upload.
   *   Anything outside this set is considered "ours". Pass `[]` if
   *   the estimate was freshly created and you know it had no
   *   prior drawings.
   * @param deadlineMs - Total polling budget; defaults to 5 minutes.
   * @param pollIntervalMs - Delay between polls; defaults to 2 s.
   * @returns the new {@link IDrawing} once it's ready.
   * @throws if no new drawing appears, OR a new drawing appears but
   *   never reaches Complete, before the deadline elapses. Error
   *   carries the last list snapshot for diagnosis.
   */
  async pollUntilNewDrawingComplete(
    estimateId: string,
    baselineIds: readonly string[],
    deadlineMs: number = 300_000,
    pollIntervalMs: number = 2_000
  ): Promise<IDrawing> {
    const start = Date.now();
    const deadline = start + deadlineMs;
    let pollCount = 0;
    let lastSnapshot = "<no list returned yet>";
    let lastProgressLogMs = 0;
    const baselineSet = new Set(baselineIds);
    // Status enum mirror: 0=None, 1=InProgress, 2=Complete, 3=NewVersion.
    const statusName = (s: number | undefined): string =>
      s === 0 ? "None" :
      s === 1 ? "InProgress" :
      s === 2 ? "Complete" :
      s === 3 ? "NewVersion" :
      `Unknown(${s})`;

    let firstSightingLogged = false;
    while (Date.now() < deadline) {
      pollCount++;
      try {
        const drawings = await this.listDrawingsForEstimate(estimateId);
        const newDrawings = drawings.filter((d) => !baselineSet.has(d.id));
        // First time we see a new drawing, dump EVERY field the API
        // returned for it. The interface we type against only models the
        // fields we currently use, so an unmodelled `conversionError`,
        // `errorMessage`, `processingState`, etc. would be invisible
        // otherwise. Server-side stalls almost always leave a clue in
        // one of those unmodelled fields.
        if (!firstSightingLogged && newDrawings.length > 0) {
          firstSightingLogged = true;
          console.log(
            `[Drawings API] First sighting of new drawing(s) on poll ` +
              `${pollCount} @ ${Math.round((Date.now() - start) / 1000)}s. ` +
              `RAW PAYLOAD(S) — all fields the list endpoint returned:\n` +
              newDrawings
                .map((d) => `  ${JSON.stringify(d, null, 2)}`)
                .join("\n")
          );
        }
        lastSnapshot = newDrawings
          .map(
            (d) =>
              `{id=${d.id}, status=${statusName(d.status)}, ` +
              `isConverting=${d.isConverting ?? "<absent>"}, ` +
              `originalFileName=${d.originalFileName ?? "<absent>"}}`
          )
          .join("; ");
        const ready = newDrawings.find(
          (d) => d.status === DRAWING_STATUS_COMPLETE
        );
        if (ready) {
          console.log(
            `[Drawings API] New drawing ready after ${pollCount} polls ` +
              `(${Math.round((Date.now() - start) / 1000)}s). ` +
              `drawingId="${ready.id}", estimateId="${estimateId}".`
          );
          return ready;
        }
        // Periodic progress log every 15 s so a slow conversion shows
        // up in the terminal output rather than appearing as a silent
        // 5-minute hang.
        const elapsed = Date.now() - start;
        if (elapsed - lastProgressLogMs >= 15_000) {
          lastProgressLogMs = elapsed;
          console.log(
            `[Drawings API] poll ${pollCount} @ ${Math.round(elapsed / 1000)}s ` +
              `— ${newDrawings.length} new drawing(s), none Complete yet. ` +
              `Snapshot: [${lastSnapshot || "<empty>"}].`
          );
        }
      } catch (e) {
        lastSnapshot = `<list call threw: ${e instanceof Error ? e.message : String(e)}>`;
      }
      await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
    }

    throw new Error(
      `[Drawings API] pollUntilNewDrawingComplete timed out after ` +
        `${Math.round(deadlineMs / 1000)} s (${pollCount} polls). ` +
        `estimateId="${estimateId}", baselineIds=${JSON.stringify(baselineIds)}. ` +
        `Last new-drawings snapshot: [${lastSnapshot}].`
    );
  }

  /**
   * Applies a saved {@link IScale} to the given drawing via JSON-Patch.
   * Mirrors `DrawingsService.updateDrawingFullScale` in
   * `libs/shared/estimating/drawings/data-access/src/lib/services/drawings.service.ts:73-78`.
   *
   * The PATCH replaces both `/scale` (the embedded Scale object) and
   * `/scaleId` (the FK to the Scales row) so the backend's projection
   * stays consistent.
   */
  async patchDrawingScale(drawingId: string, scale: IScale): Promise<void> {
    if (!scale.id) {
      throw new Error(
        `[Drawings API] patchDrawingScale requires a persisted scale with a ` +
          `non-empty id (got "${scale.id}"). Did you forget to call createScale first?`
      );
    }
    const url = `${this.apiBaseUrl}${this.drawingsPath}/drawing/scale/${encodeURIComponent(drawingId)}`;
    const patchBody = [
      { op: "replace", path: "/scale", value: scale },
      { op: "replace", path: "/scaleId", value: scale.id },
    ];
    const response = await this.request.patch(url, {
      headers: this.authHeaders,
      data: patchBody,
      timeout: 60_000,
    });
    await this.assertOk(
      response,
      `PATCH ${this.drawingsPath}/drawing/scale/${drawingId}`
    );
  }

  /**
   * Deletes a drawing by id. Used defensively by the seed spec when a
   * previous run left a half-converted drawing behind, and by future
   * tests that explicitly add and remove drawings.
   *
   * Mirrors `DrawingsService.deleteDrawing` in
   * `libs/shared/estimating/drawings/data-access/src/lib/services/drawings.service.ts:37-39`.
   *
   * Idempotent — a 404 from a non-existent drawing is treated as
   * success so the caller doesn't need to track which drawings still
   * exist on teardown.
   */
  async deleteDrawing(drawingId: string): Promise<void> {
    const url = `${this.apiBaseUrl}${this.drawingsPath}/drawing/${encodeURIComponent(drawingId)}`;
    const response = await this.request.delete(url, {
      headers: this.deleteHeaders,
      timeout: 60_000,
    });
    if (response.status() === 404) {
      console.log(
        `[Drawings API] DELETE drawing/${drawingId} returned 404 — ` +
          `already deleted, treating as success.`
      );
      return;
    }
    await this.assertOk(response, `DELETE ${this.drawingsPath}/drawing/${drawingId}`);
  }

  // ---------------------------------------------------------------------------
  // /drawings/scales — scale CRUD
  // ---------------------------------------------------------------------------

  /**
   * Creates a Scale row. Mirrors `ScalesService.createScale` in
   * `libs/shared/estimating/drawing-scales/data-access/src/lib/services/scales.service.ts:15-17`.
   *
   * The product code POSTs `scale.payload` (an unwrapped Scale object);
   * the wire shape is the same as {@link ICreateScaleRequest}. The
   * server allocates `id` + `createdOn` + `createdBy` and returns the
   * full `IScale`.
   */
  async createScale(req: ICreateScaleRequest): Promise<IScale> {
    const url = `${this.apiBaseUrl}${this.scalesPath}`;
    const response = await this.request.post(url, {
      headers: this.authHeaders,
      data: req,
      timeout: 60_000,
    });
    await this.assertOk(response, `POST ${this.scalesPath}`);
    const parsed = (await response.json()) as IScale;
    if (!parsed || typeof parsed.id !== "string" || parsed.id.length === 0) {
      throw new Error(
        `[Drawings API] createScale returned a Scale without a populated id: ` +
          `${JSON.stringify(parsed).substring(0, 500)}.`
      );
    }
    return parsed;
  }

  /**
   * Deletes a Scale row. Used by the seed cleanup path when a previous
   * partial run left a scale behind.
   *
   * Mirrors `ScalesService.deleteScale`. Idempotent — 404 is success.
   */
  async deleteScale(scaleId: string): Promise<void> {
    const url = `${this.apiBaseUrl}${this.scalesPath}/${encodeURIComponent(scaleId)}`;
    const response = await this.request.delete(url, {
      headers: this.deleteHeaders,
      timeout: 60_000,
    });
    if (response.status() === 404) {
      console.log(
        `[Drawings API] DELETE scales/${scaleId} returned 404 — ` +
          `already deleted, treating as success.`
      );
      return;
    }
    await this.assertOk(response, `DELETE ${this.scalesPath}/${scaleId}`);
  }
}
