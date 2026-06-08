/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import type { APIRequestContext, APIResponse } from "@playwright/test";

/**
 * Shape of a Cost Library resource returned by the Cost Libraries API.
 */
export interface ICostLibrary {
  readonly id: string;
  readonly name: string;
  readonly [key: string]: unknown;
}

/**
 * Request body sent to POST /costlibraries/libraries.
 */
export interface ICreateCostLibraryRequest {
  name: string;
}

/**
 * API client for the Cost Libraries resource.
 *
 * Base URL: `{platformServicesApiBaseUrl}/costlibraries/libraries`
 *
 * Uses Playwright's `APIRequestContext` so every request is handled within
 * the test's network isolation boundary (retries, tracing, HAR capture, etc.).
 */
export class CostLibraries {
  private readonly request: APIRequestContext;
  private readonly bearerToken: string;
  private readonly apiBaseUrl: string;

  /** Path prefix for the cost libraries collection. */
  private readonly librariesPath = "/costlibraries/libraries";

  /**
   * Path prefix for the cost library items collection.
   * The items controller is mounted at {costLibraryURI}/items (flat, not nested under
   * libraries), matching the CostLibraryItemService URL: `${costLibraryURI}/items/{id}`.
   * This is confirmed by the PATCH URL observed in e2e tests: `costlibraries/items/{id}`.
   */
  private readonly itemsPath = "/costlibraries/items";

  constructor(
    request: APIRequestContext,
    bearerToken: string,
    apiBaseUrl: string
  ) {
    this.request = request;
    this.bearerToken = bearerToken;
    this.apiBaseUrl = apiBaseUrl.replace(/\/$/, "");
  }

  private get authHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.bearerToken}`,
      "Content-Type": "application/json",
    };
  }

  private async assertOk(response: APIResponse, context: string): Promise<APIResponse> {
    if (!response.ok()) {
      const body = await response.text().catch(() => "<unreadable body>");
      const hint =
        response.status() === 401
          ? "\n[Hint] Bearer token has expired or the session was invalidated server-side. " +
            "Delete .auth/ProjectOwner.json and re-run, or set PLAYWRIGHT_FORCE_REAUTH=1."
          : "";
      throw new Error(
        `[CostLibraries API] ${context} failed with status ${response.status()}: ${body}${hint}`
      );
    }
    return response;
  }

  /**
   * Creates a new Cost Library via POST.
   *
   * @param name - The display name for the new cost library.
   * @returns The server-assigned identifier of the created library.
   */
  async createCostLibrary(name: string): Promise<string> {
    const payload: ICreateCostLibraryRequest = { name };
    const response = await this.request.post(
      `${this.apiBaseUrl}${this.librariesPath}`,
      {
        headers: this.authHeaders,
        data: payload,
      }
    );
    await this.assertOk(response, `POST ${this.librariesPath}`);
    const body = (await response.json()) as Partial<ICostLibrary>;
    if (!body.id) {
      throw new Error(
        `[CostLibraries API] POST ${this.librariesPath} succeeded but response contained no "id" field. ` +
          `Body: ${JSON.stringify(body)}`
      );
    }
    return body.id;
  }

  /**
   * Deletes a Cost Library by its id via DELETE.
   *
   * @param id - The server-assigned cost library identifier.
   */
  async deleteCostLibrary(id: string): Promise<void> {
    const response = await this.request.delete(
      `${this.apiBaseUrl}${this.librariesPath}/${encodeURIComponent(id)}`,
      { headers: this.authHeaders }
    );
    await this.assertOk(response, `DELETE ${this.librariesPath}/${id}`);
  }

  /**
   * Deletes a Cost Library Item by its id via DELETE.
   *
   * The items endpoint is flat: DELETE /costlibraries/items/{itemId}.
   * The `libraryId` parameter is accepted for caller context but is not part
   * of the URL — the server locates the item by its own id alone.
   *
   * @param _libraryId - The owning cost library id (informational; not used in URL).
   * @param itemId     - The server-assigned item identifier.
   */
  async deleteCostLibraryItem(_libraryId: string, itemId: string): Promise<void> {
    const itemPath = `${this.itemsPath}/${encodeURIComponent(itemId)}`;
    const response = await this.request.delete(
      `${this.apiBaseUrl}${itemPath}`,
      { headers: this.authHeaders }
    );
    await this.assertOk(response, `DELETE ${itemPath}`);
  }
}
