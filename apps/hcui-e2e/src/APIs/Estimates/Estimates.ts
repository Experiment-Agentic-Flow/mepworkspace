import type { APIRequestContext, APIResponse } from "@playwright/test";
import type { IEstimate } from "../../Core/Configuration/types";

/**
 * API client for the Estimates resource.
 *
 * Uses Playwright's `APIRequestContext` so every request is handled within
 * the test's network isolation boundary (retries, tracing, HAR capture, etc.).
 *
 * Authentication is performed via a Bearer token extracted from the saved
 * Cognito storageState — see `src/Auth/token-helper.ts`.
 */
export class Estimates {
  private readonly request: APIRequestContext;
  private readonly bearerToken: string;
  private readonly apiBaseUrl: string;

  /** POST path: create a new estimate. */
  private readonly createPath = '/estimatedata/estimateorchestrator/estimate';
  /** DELETE path: delete an estimate. ID is appended as a path segment. */
  private readonly deletePath = '/estimatedata/estimate';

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

  /** Common headers added to every request. */
  private get authHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.bearerToken}`,
      "Content-Type": "application/json",
      "x-application": "mep",
    };
  }

  /**
   * Asserts that the response has a 2xx status and returns it.
   * Includes the response body in the error message for easier debugging.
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
        `[Estimates API] ${context} failed with status ${response.status()}: ${body}${hint}`
      );
    }
    return response;
  }

  /**
   * Creates a new Estimate via POST.
   *
   * @param data - Estimate fields for the create request.
   * @returns The created estimate including the server-assigned `id`.
   */
  async createEstimate(data: Record<string, unknown>): Promise<IEstimate> {
    const response = await this.request.post(
      `${this.apiBaseUrl}${this.createPath}`,
      {
        headers: this.authHeaders,
        data,
      }
    );
    await this.assertOk(response, `POST ${this.createPath}`);
    return (await response.json()) as IEstimate;
  }

  /**
   * Deletes an Estimate by its id via DELETE.
   *
   * Token type: **access token** (`token.accessToken` from `mepauthenticate`).
   * Confirmed against `DELETE /estimatedata/estimate/{id}` — the endpoint
   * accepts the access token and returns HTTP 200 on success.
   * Do NOT use the ID token here; `deleteestimateorchestrator` (a different,
   * unused endpoint) was the source of the ID-token requirement rumour.
   *
   * @param id - The server-assigned estimate identifier.
   */
  async deleteEstimate(id: string): Promise<void> {
    const response = await this.request.delete(
      `${this.apiBaseUrl}${this.deletePath}/${id}`,
      {
        // DELETE has no body — omit Content-Type so the API Gateway routes
        // the request to the correct handler. The x-application header is
        // required by the nginx/API Gateway layer.
        headers: {
          Authorization: `Bearer ${this.bearerToken}`,
          "x-application": "mep",
          Accept: "application/json, text/plain, */*",
        },
      }
    );
    await this.assertOk(response, `DELETE ${this.deletePath}/${id}`);
  }
}
