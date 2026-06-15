/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import type { APIRequestContext, APIResponse } from "@playwright/test";
import * as fs from "fs";
import * as path from "path";

/**
 * API client for Drawings, Drawing Conversion, and Drawing Scales
 * resources hosted on the Platform Services host
 * (`https://<env>-services.trimbleplatform.ninja`).
 *
 * Mirrors the architecture of {@link ../Estimates/Estimates} — uses Playwright's
 * `APIRequestContext` so every request flows through test-level retries, tracing,
 * and HAR capture, and authenticates with the same Bearer token.
 *
 * Endpoints:
 *   - `/drawings`         — Drawing CRUD (upload, list, delete).
 *   - `/drawings/scales`  — Scale CRUD (create, patch, delete).
 *   - `/drawings/convert` — Drawing conversion status polling.
 */
export class Drawings {
  private readonly request: APIRequestContext;
  private readonly bearerToken: string;
  private readonly apiBaseUrl: string;
  private readonly userId: string;

  /** Path prefix for the drawings service. */
  private readonly drawingsPath = "/drawings";

  constructor(
    request: APIRequestContext,
    bearerToken: string,
    apiBaseUrl: string,
    userId: string
  ) {
    this.request = request;
    this.bearerToken = bearerToken;
    // Strip trailing slash so path concatenation is consistent.
    this.apiBaseUrl = apiBaseUrl.replace(/\/$/, "");
    this.userId = userId;
  }

  /**
   * Common headers added to every request.
   * The `x-application: mep` header is required by the nginx/API Gateway.
   */
  private get authHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.bearerToken}`,
      "x-application": "mep",
    };
  }

  /**
   * Headers for DELETE requests. No Content-Type since DELETE has no body.
   */
  private get deleteHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.bearerToken}`,
      "x-application": "mep",
      Accept: "application/json, text/plain, */*",
    };
  }

  /**
   * Asserts that the response has a 2xx status and returns it.
   * Includes the response body in the error message for debugging.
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
        `[Drawings API] ${context} failed with status ${response.status()}: ${body}${hint}`
      );
    }
    return response;
  }

  /**
   * Uploads a drawing file (PDF or PNG) to an estimate.
   * Returns the slotId assigned by the server.
   *
   * @param estimateId - The estimate to attach the drawing to.
   * @param assetPath - Absolute file path to the drawing (PDF or PNG).
   * @returns The slotId of the uploaded drawing.
   * @throws If the file doesn't exist or the upload fails.
   */
  async uploadDrawing(estimateId: string, assetPath: string): Promise<string> {
    if (!fs.existsSync(assetPath)) {
      throw new Error(`[Drawings API] Drawing file not found: ${assetPath}`);
    }

    const filename = path.basename(assetPath);
    const mimeType = assetPath.endsWith(".pdf") ? "application/pdf" : "image/png";
    const fileBuffer = fs.readFileSync(assetPath);

    // Use FormData for multipart/form-data upload
    const formData = new FormData();
    const blob = new Blob([fileBuffer], { type: mimeType });
    formData.append("file", blob, filename);

    const url = `${this.apiBaseUrl}${this.drawingsPath}/${estimateId}/upload`;
    const response = await this.request.post(url, {
      headers: this.authHeaders,
      multipart: formData,
      timeout: 60_000,
    });

    await this.assertOk(response, `uploadDrawing(${estimateId}, ${filename})`);

    const json = (await response.json()) as { slotId?: string };
    if (!json.slotId) {
      throw new Error(
        `[Drawings API] uploadDrawing returned no slotId. Response: ${JSON.stringify(json)}`
      );
    }

    return json.slotId;
  }

  /**
   * Polls for a drawing conversion to complete, identified by a name fragment.
   * Waits up to the specified timeout for the drawing to appear in the
   * estimate's drawing list with a converted status.
   *
   * @param estimateId - The estimate containing the drawing.
   * @param nameFragment - Part of the drawing's filename (without extension).
   * @param timeoutMs - Maximum time to wait (milliseconds).
   * @returns The completed drawing object with id.
   * @throws If the timeout expires or the drawing never converts.
   */
  async waitForDrawing(
    estimateId: string,
    nameFragment: string,
    timeoutMs: number
  ): Promise<{ id: string }> {
    const startTime = Date.now();
    const pollIntervalMs = 2_000; // Poll every 2 seconds

    while (Date.now() - startTime < timeoutMs) {
      try {
        const drawings = await this.listDrawingsForEstimate(estimateId);
        const found = drawings.find((d) => d.name?.includes(nameFragment));
        if (found && found.id) {
          return { id: found.id };
        }
      } catch (e) {
        // Transient errors during polling are acceptable; retry
        console.debug(
          `[Drawings API] waitForDrawing poll error (retrying): ${e instanceof Error ? e.message : e}`
        );
      }

      await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
    }

    throw new Error(
      `[Drawings API] Timeout waiting for drawing conversion (${nameFragment}). ` +
        `Waited ${timeoutMs}ms; drawing never appeared in estimate's drawing list.`
    );
  }

  /**
   * Polls for a new drawing to appear in an estimate after an upload.
   * Compares the current drawing list to a baseline to detect new arrivals,
   * useful when multiple drawings are present.
   *
   * @param estimateId - The estimate to monitor.
   * @param baselineDrawingIds - Drawing IDs known to exist before upload.
   * @param timeoutMs - Maximum time to wait (milliseconds).
   * @param pollIntervalMs - Time between polls (milliseconds).
   * @returns The newly converted drawing with id and metadata.
   * @throws If the timeout expires or no new drawing appears.
   */
  async pollUntilNewDrawingComplete(
    estimateId: string,
    baselineDrawingIds: string[],
    timeoutMs: number,
    pollIntervalMs: number
  ): Promise<{ id: string; name?: string }> {
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
      try {
        const drawings = await this.listDrawingsForEstimate(estimateId);
        const newDrawing = drawings.find((d) => !baselineDrawingIds.includes(d.id));
        if (newDrawing && newDrawing.id) {
          return { id: newDrawing.id, name: newDrawing.name };
        }
      } catch (e) {
        // Transient errors during polling are acceptable; retry
        console.debug(
          `[Drawings API] pollUntilNewDrawingComplete error (retrying): ${
            e instanceof Error ? e.message : e
          }`
        );
      }

      await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
    }

    throw new Error(
      `[Drawings API] Timeout waiting for new drawing conversion. ` +
        `Waited ${timeoutMs}ms; no new drawing appeared in estimate's drawing list.`
    );
  }

  /**
   * Lists all drawings attached to an estimate.
   *
   * @param estimateId - The estimate to query.
   * @returns Array of drawing objects with id, name, scaleId, etc.
   */
  async listDrawingsForEstimate(
    estimateId: string
  ): Promise<Array<{ id: string; name?: string; scaleId?: string }>> {
    const url = `${this.apiBaseUrl}${this.drawingsPath}/${estimateId}`;
    const response = await this.request.get(url, {
      headers: this.authHeaders,
      timeout: 30_000,
    });

    await this.assertOk(response, `listDrawingsForEstimate(${estimateId})`);

    const json = (await response.json()) as {
      drawings?: Array<{ id: string; name?: string; scaleId?: string }>;
    };
    return json.drawings ?? [];
  }

  /**
   * Creates a new drawing scale.
   *
   * @param scalePayload - Scale configuration (name, scaleType, lengths, units, etc.).
   * @returns The created scale object with id.
   */
  async createScale(scalePayload: Record<string, unknown>): Promise<{ id: string }> {
    const url = `${this.apiBaseUrl}${this.drawingsPath}/scales`;
    const response = await this.request.post(url, {
      headers: { ...this.authHeaders, "Content-Type": "application/json" },
      data: scalePayload,
      timeout: 30_000,
    });

    await this.assertOk(response, `createScale`);

    const json = (await response.json()) as { id?: string };
    if (!json.id) {
      throw new Error(
        `[Drawings API] createScale returned no id. Response: ${JSON.stringify(json)}`
      );
    }

    return { id: json.id };
  }

  /**
   * Attaches a scale to a drawing (patches the drawing's scaleId).
   *
   * @param drawingId - The drawing to update.
   * @param scale - The scale object with id to attach.
   */
  async patchDrawingScale(
    drawingId: string,
    scale: Record<string, unknown>
  ): Promise<void> {
    const url = `${this.apiBaseUrl}${this.drawingsPath}/${drawingId}/scale`;
    const response = await this.request.patch(url, {
      headers: { ...this.authHeaders, "Content-Type": "application/json" },
      data: scale,
      timeout: 30_000,
    });

    await this.assertOk(response, `patchDrawingScale(${drawingId})`);
  }

  /**
   * Deletes a drawing from an estimate.
   *
   * @param drawingId - The drawing to delete.
   */
  async deleteDrawing(drawingId: string): Promise<void> {
    const url = `${this.apiBaseUrl}${this.drawingsPath}/${drawingId}`;
    const response = await this.request.delete(url, {
      headers: this.deleteHeaders,
      timeout: 30_000,
    });

    await this.assertOk(response, `deleteDrawing(${drawingId})`);
  }

  /**
   * Deletes a scale.
   *
   * @param scaleId - The scale to delete.
   */
  async deleteScale(scaleId: string): Promise<void> {
    const url = `${this.apiBaseUrl}${this.drawingsPath}/scales/${scaleId}`;
    const response = await this.request.delete(url, {
      headers: this.deleteHeaders,
      timeout: 30_000,
    });

    await this.assertOk(response, `deleteScale(${scaleId})`);
  }
}
