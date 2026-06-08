/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import * as fs from "fs";
import * as nodePath from "path";
import type { APIRequestContext, APIResponse } from "@playwright/test";
import type {
  ICreateScaleRequest,
  IDrawing,
  IScale,
} from "../../Core/Configuration/types";

/**
 * Minimal shape of the upload slot returned by
 * GET /conversion/convert/upload?count=N.
 */
interface UploadSlot {
  uploadUrl: string;
  drawingId: string;
}

/**
 * Minimal shape of a drawing record returned by
 * GET /drawings/drawing/list/{estimateId}.
 *
 * Key fields used for conversion-complete detection:
 * - `isConverting` — true while the conversion pipeline is processing
 * - `pngPath`      — non-null once PNG tiles are written (THE reliable signal)
 * - `status`       — unreliable; stays at 0 even after conversion completes
 */
interface DrawingRecord {
  id: string;
  name: string;
  originalFileName: string;
  isConverting: boolean;
  status?: number;
  pngPath?: string;
  scaleId?: string;
}

/**
 * Minimal shape of a scale record returned by GET /drawings/scales.
 */
export interface ScaleRecord {
  id: string;
  name: string;
  screenLength: number;
  drawingLength: number;
  scaleType?: number;
}

/**
 * Sentinel scaleId sent in DocumentToConvert when no scale has been selected.
 */
const NOT_SET_SCALE_ID = "Not Set";

/** PNG conversion DPI used by TrimbleConversionService. */
const PNG_CONVERSION_DPI = 150;

/**
 * API client for Drawings and Conversion resources hosted on the MEP Platform
 * Services host (`https://<env>-services.trimbleplatform.ninja`).
 *
 * Implements the four-step drawing upload flow matching the Angular app:
 *   1. GET  /conversion/convert/upload?count=1  — acquire pre-signed upload slot
 *   2. PUT  {uploadUrl}                          — stream raw bytes to storage
 *   3. PUT  /drawings/document                   — register drawing record
 *   4. POST /conversion/convert/begin            — trigger conversion pipeline
 *
 * Supplemental operations:
 *   - waitForDrawing  — poll until conversion complete (pngPath set)
 *   - findScale       — fetch /drawings/scales and locate by name
 *   - setDrawingScale — apply a scale to one or more drawingIds (batch)
 *   - patchDrawingScale — apply scale via JSON-Patch (single drawing)
 *   - listDrawingsForEstimate, deleteDrawing, createScale, deleteScale
 */
export class Drawings {
  private readonly request: APIRequestContext;
  private readonly bearerToken: string;
  private readonly apiBaseUrl: string;
  private readonly userId: string;

  private readonly conversionPath = "/conversion";
  private readonly drawingsPath = "/drawings";
  private readonly scalesPath = "/drawings/scales";

  /**
   * @param request      - Playwright API request context for tracing/HAR.
   * @param bearerToken  - OAuth access token (used for Authorization header).
   * @param apiBaseUrl   - MEP Platform Services base URL.
   * @param userId       - MEP platform user UUID (`token.uuid` from the
   *   `mepauthenticate` localStorage entry). Use `extractUserId(AUTH_FILE)`
   *   from token-helper. Do NOT use the OAuth token's `sub` — different JWT.
   */
  constructor(
    request: APIRequestContext,
    bearerToken: string,
    apiBaseUrl: string,
    userId: string
  ) {
    this.request = request;
    this.bearerToken = bearerToken;
    this.apiBaseUrl = apiBaseUrl.replace(/\/$/, "");
    this.userId = userId;
  }

  private get authHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.bearerToken}`,
      "Content-Type": "application/json",
      "x-application": "mep",
    };
  }

  private get deleteHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.bearerToken}`,
      "x-application": "mep",
      Accept: "application/json, text/plain, */*",
    };
  }

  private async assertOk(
    response: APIResponse,
    context: string
  ): Promise<APIResponse> {
    if (!response.ok()) {
      const body = await response.text().catch(() => "<unreadable body>");
      const hint =
        response.status() === 401
          ? "\n[Hint] Bearer token expired. Delete .auth/ProjectOwner.json and re-run."
          : "";
      throw new Error(
        `[Drawings API] ${context} failed (status ${response.status()}): ${body}${hint}`
      );
    }
    return response;
  }

  // ---------------------------------------------------------------------------
  // Four-step upload pipeline
  // ---------------------------------------------------------------------------

  /**
   * Uploads a drawing file to the estimate via the four-step conversion
   * pipeline matching `DrawingsFacade.uploadDrawings`:
   *
   *   Step 1 — GET /conversion/convert/upload?count=1   — acquire upload slot
   *   Step 2 — PUT raw bytes to the pre-signed storage URL
   *   Step 3 — PUT /drawings/document                   — create drawing record
   *   Step 4 — POST /conversion/convert/begin           — trigger conversion
   *
   * Step 3 MUST precede Step 4.
   *
   * @param estimateId - Target estimate identifier (jobId in the begin body).
   * @param filePath   - Absolute path to the drawing file on disk.
   * @returns The `drawingId` assigned by the conversion service.
   */
  async uploadDrawing(estimateId: string, filePath: string): Promise<string> {
    const originalFileName = nodePath.basename(filePath);
    const dotIndex = originalFileName.lastIndexOf(".");
    const incomingFormat =
      dotIndex !== -1 ? originalFileName.substring(dotIndex + 1) : "pdf";
    const fileName =
      dotIndex !== -1
        ? originalFileName.substring(0, dotIndex)
        : originalFileName;

    // Step 1: Acquire pre-signed upload slot
    const slotsUrl = `${this.apiBaseUrl}${this.conversionPath}/convert/upload?count=1`;
    const slotsResponse = await this.request.get(slotsUrl, {
      headers: this.authHeaders,
      timeout: 30_000,
    });
    await this.assertOk(slotsResponse, "GET /conversion/convert/upload");
    const [{ uploadUrl, drawingId }] =
      (await slotsResponse.json()) as UploadSlot[];

    console.log(
      `[Drawings API] Upload slot acquired: drawingId="${drawingId}", estimateId="${estimateId}".`
    );

    // Step 2: PUT raw bytes (NO Authorization header — URL is pre-signed)
    const fileBuffer = fs.readFileSync(filePath);
    const putResponse = await this.request.put(uploadUrl, {
      data: fileBuffer,
      headers: { "Content-Type": "application/octet-stream" },
      timeout: 60_000,
    });
    await this.assertOk(putResponse, "PUT presigned upload URL");

    console.log(
      `[Drawings API] File "${originalFileName}" uploaded (${fileBuffer.length} bytes).`
    );

    // Step 3: Register drawing record (MUST be before beginConversion)
    const documentUrl = `${this.apiBaseUrl}${this.drawingsPath}/document`;
    const documentResponse = await this.request.put(documentUrl, {
      headers: this.authHeaders,
      data: {
        documentId: drawingId,
        estimateId,
        scaleId: NOT_SET_SCALE_ID,
        connectFileId: "",
        runScaleDetectionOption: 0,
        runTitleBlockExtraction: false,
      },
      timeout: 30_000,
    });
    await this.assertOk(
      documentResponse,
      "PUT /drawings/document (saveDocumentToConvert)"
    );

    console.log(`[Drawings API] Drawing record saved: drawingId="${drawingId}".`);

    // Step 4: Begin conversion
    const beginUrl = `${this.apiBaseUrl}${this.conversionPath}/convert/begin`;
    const beginResponse = await this.request.post(beginUrl, {
      headers: this.authHeaders,
      data: {
        drawingId,
        jobId: estimateId,
        incomingFormat,
        fileName,
        outputFormat: "svg;png",
        dpi: PNG_CONVERSION_DPI,
        userId: this.userId,
        supportsPageReviews: false,
      },
      timeout: 30_000,
    });
    await this.assertOk(beginResponse, "POST /conversion/convert/begin");

    console.log(
      `[Drawings API] Conversion started: drawingId="${drawingId}", fileName="${fileName}".`
    );
    return drawingId;
  }

  // ---------------------------------------------------------------------------
  // Conversion polling
  // ---------------------------------------------------------------------------

  /**
   * Polls until a drawing matching `nameFragment` is fully converted.
   *
   * Complete when: name matches + isConverting===false + pngPath is set.
   * The `status` field stays at 0 even after conversion, so pngPath is
   * the only reliable completion signal.
   *
   * @param estimateId   - Estimate to poll.
   * @param nameFragment - Substring to match in drawing name/originalFileName.
   * @param timeoutMs    - Maximum wait (default 300s).
   */
  async waitForDrawing(
    estimateId: string,
    nameFragment: string,
    timeoutMs = 300_000
  ): Promise<DrawingRecord> {
    const url =
      `${this.apiBaseUrl}${this.drawingsPath}/drawing/list/` +
      `${encodeURIComponent(estimateId)}?includePreviousVersions=true`;
    const start = Date.now();
    const deadline = start + timeoutMs;
    let pollCount = 0;

    while (Date.now() < deadline) {
      pollCount++;
      try {
        const response = await this.request.get(url, {
          headers: this.authHeaders,
          timeout: 30_000,
        });
        if (response.ok()) {
          const drawings = (await response.json()) as DrawingRecord[];
          if (pollCount === 1 || pollCount % 6 === 0) {
            const summary = drawings
              .map(
                (d) =>
                  `"${d.name ?? d.originalFileName}" isConverting=${d.isConverting} status=${d.status} pngPath=${d.pngPath ? "<set>" : "null"}`
              )
              .join(", ");
            console.log(
              `[Drawings API] Poll ${pollCount} (${Math.round((Date.now() - start) / 1000)}s): ` +
                `${drawings.length} drawing(s): [${summary || "<none>"}]`
            );
          }
          const match = drawings.find(
            (d) =>
              (d.name?.includes(nameFragment) ||
                d.originalFileName?.includes(nameFragment)) &&
              !d.isConverting &&
              !!d.pngPath
          );
          if (match) {
            console.log(
              `[Drawings API] Drawing "${nameFragment}" ready after ${pollCount} polls ` +
                `(${Math.round((Date.now() - start) / 1000)}s): id="${match.id}".`
            );
            return match;
          }
        }
      } catch {
        // Network blip — retry on next poll.
      }
      await new Promise<void>((resolve) => setTimeout(resolve, 5_000));
    }

    throw new Error(
      `[Drawings API] Drawing "${nameFragment}" did not finish converting in ` +
        `estimate "${estimateId}" within ${Math.round(timeoutMs / 1000)}s ` +
        `(${pollCount} polls). Check the conversion pipeline logs.`
    );
  }

  // ---------------------------------------------------------------------------
  // Scale operations
  // ---------------------------------------------------------------------------

  /**
   * Fetches all available scales and returns the one matching `scaleName`.
   */
  async findScale(scaleName: string): Promise<ScaleRecord> {
    const url = `${this.apiBaseUrl}${this.scalesPath}`;
    const response = await this.request.get(url, {
      headers: this.authHeaders,
      timeout: 30_000,
    });
    await this.assertOk(response, "GET /drawings/scales");
    const scales = (await response.json()) as ScaleRecord[];
    const match = scales.find((s) => s.name === scaleName);
    if (!match) {
      const names = scales.slice(0, 20).map((s) => s.name).join(", ");
      throw new Error(
        `[Drawings API] Scale "${scaleName}" not found. First 20: [${names}]`
      );
    }
    return match;
  }

  /**
   * Applies a scale to one or more drawings via POST /drawings/drawing/scale.
   * Batch endpoint — mirrors `DrawingsService.updateMultipleDrawingsFullScale`.
   */
  async setDrawingScale(scale: ScaleRecord, drawingIds: string[]): Promise<void> {
    const url = `${this.apiBaseUrl}${this.drawingsPath}/drawing/scale`;
    const response = await this.request.post(url, {
      headers: this.authHeaders,
      data: { scale, drawingIds },
      timeout: 30_000,
    });
    await this.assertOk(response, "POST /drawings/drawing/scale");
    console.log(
      `[Drawings API] Scale "${scale.name}" applied to drawingIds=[${drawingIds.join(", ")}].`
    );
  }

  /** Creates a Scale row. Returns the full IScale with server-allocated id. */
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

  // ---------------------------------------------------------------------------
  // Drawing list + CRUD
  // ---------------------------------------------------------------------------

  /** Lists drawings attached to `estimateId`. */
  async listDrawingsForEstimate(estimateId: string): Promise<IDrawing[]> {
    const url =
      `${this.apiBaseUrl}${this.drawingsPath}/drawing/list/` +
      `${encodeURIComponent(estimateId)}?includePreviousVersions=true`;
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
        `[Drawings API] listDrawingsForEstimate expected an array; got ${typeof parsed}.`
      );
    }
    return parsed as IDrawing[];
  }

  /** Applies a saved IScale to a drawing via JSON-Patch (single drawing). */
  async patchDrawingScale(drawingId: string, scale: IScale): Promise<void> {
    if (!scale.id) {
      throw new Error(
        `[Drawings API] patchDrawingScale requires a persisted scale with a non-empty id.`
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

  /** Deletes a drawing by id. Idempotent — 404 is success. */
  async deleteDrawing(drawingId: string): Promise<void> {
    const url = `${this.apiBaseUrl}${this.drawingsPath}/drawing/${encodeURIComponent(drawingId)}`;
    const response = await this.request.delete(url, {
      headers: this.deleteHeaders,
      timeout: 60_000,
    });
    if (response.status() === 404) {
      console.log(`[Drawings API] DELETE drawing/${drawingId} → 404, already deleted.`);
      return;
    }
    await this.assertOk(response, `DELETE ${this.drawingsPath}/drawing/${drawingId}`);
  }

  /** Deletes a Scale row. Idempotent — 404 is success. */
  async deleteScale(scaleId: string): Promise<void> {
    const url = `${this.apiBaseUrl}${this.scalesPath}/${encodeURIComponent(scaleId)}`;
    const response = await this.request.delete(url, {
      headers: this.deleteHeaders,
      timeout: 60_000,
    });
    if (response.status() === 404) {
      console.log(`[Drawings API] DELETE scales/${scaleId} → 404, already deleted.`);
      return;
    }
    await this.assertOk(response, `DELETE ${this.scalesPath}/${scaleId}`);
  }
}
