/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import type { APIRequestContext, APIResponse, Page } from "@playwright/test";
import { CostLibrariesPage } from "../../pages/cost-libraries.page";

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
   * Retrieves all Cost Libraries via GET.
   *
   * @returns An array of all cost libraries accessible to the current user.
   */
  async getAllCostLibraries(): Promise<ICostLibrary[]> {
    const response = await this.request.get(
      `${this.apiBaseUrl}${this.librariesPath}`,
      { headers: this.authHeaders }
    );
    await this.assertOk(response, `GET ${this.librariesPath}`);
    const body = (await response.json()) as ICostLibrary[] | { value?: ICostLibrary[] };

    // Handle both array and { value: [...] } response shapes.
    if (Array.isArray(body)) {
      return body;
    }
    if (body && 'value' in body && Array.isArray(body.value)) {
      return body.value;
    }
    return [];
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

  /**
   * Verifies a Cost Library exists in the UI before deletion via API.
   *
   * Behaviour is context-aware:
   * - On the **listing page** (`/libraries`): confirms the named library is visible
   *   in the list before deleting. Returns false (skip delete) if not found.
   * - On **any other page** (e.g. the detail page `/libraries/costs/{id}`): the
   *   resource demonstrably exists because the test just interacted with it.
   *   Returns true immediately so the afterEach can safely delete it without
   *   navigating away and waiting for a page that may never show `#section-title`.
   *
   * @param page - The Playwright Page object.
   * @param libraryName - The display name of the cost library to verify.
   * @returns true if safe to delete, false if the library was not found in the listing.
   */
  async verifyCostLibraryExistsBeforeDeletion(page: Page, libraryName: string): Promise<boolean> {
    try {
      const costLibrariesPage = new CostLibrariesPage(page);

      // `isVisible()` is non-waiting — returns the current DOM state synchronously.
      const onListingPage = await costLibrariesPage.sectionTitle.isVisible().catch(() => false);

      if (!onListingPage) {
        // Detail page or other context: resource is known to exist (test just used it).
        console.log(
          `[CostLibraries API] Not on /libraries listing page — skipping UI check. Proceeding with deletion of "${libraryName}".`
        );
        return true;
      }

      // Listing page: verify the library row is visible before deleting.
      const exists = await costLibrariesPage.verifyCostLibraryExistsInUI(libraryName);
      if (exists) {
        console.log(`[CostLibraries API] Verified: Cost Library "${libraryName}" exists in UI. Proceeding with API deletion.`);
      } else {
        console.warn(`[CostLibraries API] Cost Library "${libraryName}" not found in listing UI. Skipping API deletion to avoid orphaning other libraries.`);
      }
      return exists;
    } catch (e) {
      console.warn(`[CostLibraries API] Failed to verify library in UI: ${e instanceof Error ? e.message : String(e)}`);
      return false;
    }
  }
}
