/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import type { APIRequestContext, APIResponse } from "@playwright/test";

/**
 * Request body sent to POST /estimatedata/estimateorchestrator/estimate.
 */
export interface ICreateEstimateRequest {
  transactionId: string;
  isNewProject: boolean;
  correlationId: string;
  customerForestId: string;
  projectId: string;
  newEstimate: {
    name: string;
    estimateid: string;
    estimatorName: string;
    industry: string;
    region: string;
    laborUnits: string;
    availableLaborUnits: string[];
    mcaaLaborChosen: boolean;
    currency: string;
    status: string;
    measurementSystem: string;
    dueDate: string | null;
    version: number;
    isDeleted: boolean;
    isModelBased: boolean;
    contentLanguage: string;
    physicalDrawings: unknown[];
    projectName: string;
  };
  projectName: string;
  trimbleConnectLicenseId: string;
  options: {
    bidBreakdownsFeatureFlag: boolean;
  };
}

/**
 * Shape of an Estimate resource returned by the orchestrator.
 */
export interface IEstimate {
  readonly id: string;
  readonly name?: string;
  readonly [key: string]: unknown;
}

/**
 * Request body sent to POST /estimatedata/estimate.
 * Mirrors CreateMEPEstimateDto from the ECUI state layer (EstimateService.add).
 */
export interface IAddEstimateRequest {
  name: string;
  estimatorName: string;
  laborUnits?: string;
  contentLanguage?: string;
  customPayload?: string;
}

/**
 * API client for the Estimates resource.
 *
 * Endpoint map (all relative to `platformServicesApiBaseUrl`):
 *   - Create (orchestrator): POST `/estimatedata/estimateorchestrator/estimate`
 *   - List all:              GET  `/estimatedata/estimate/list`
 *   - List by project:       GET  `/estimatedata/estimates?projectId={id}`
 *   - Delete one:            DELETE `/estimatedata/estimate/{id}`
 *   - Delete by project:     DELETE `/estimatedata/estimate/project/{projectId}`
 *
 * Uses Playwright's `APIRequestContext` so every request is handled within
 * the test's network isolation boundary (retries, tracing, HAR capture, etc.).
 */
export class Estimates {
  private readonly request: APIRequestContext;
  private readonly bearerToken: string;
  private readonly apiBaseUrl: string;

  private readonly orchestratorPath = "/estimatedata/estimateorchestrator/estimate";
  /** Collection endpoint — requires `?projectId=` for filtered list queries. */
  private readonly estimatesPath = "/estimatedata/estimates";
  /** Single-resource base — used for list-all, get-by-id, and delete-by-id. */
  private readonly estimatePath = "/estimatedata/estimate";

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
      "X-Application": "EstimationConstruct",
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
        `[Estimates API] ${context} failed with status ${response.status()}: ${body}${hint}`
      );
    }
    return response;
  }

  /**
   * Lists all estimates visible to the authenticated user.
   *
   * Uses `GET /estimatedata/estimate/list` — the same endpoint the Angular app
   * calls. The collection resource at `/estimatedata/estimates` requires a
   * `projectId` query parameter and returns 404 without one.
   *
   * @returns Array of estimate summaries (id, name, and any additional fields).
   */
  async listEstimates(): Promise<IEstimate[]> {
    const path = `${this.estimatePath}/list`;
    const response = await this.request.get(
      `${this.apiBaseUrl}${path}`,
      { headers: this.authHeaders }
    );
    await this.assertOk(response, `GET ${path}`);
    return (await response.json()) as IEstimate[];
  }

  /**
   * Creates a new Estimate via POST /estimatedata/estimate.
   *
   * Mirrors EstimateService.add() from the ECUI state layer — uses the simple
   * estimate endpoint, not the orchestrator.
   *
   * @param data - Minimal estimate request payload (name, estimatorName, optional customPayload).
   * @returns The created estimate including the server-assigned `id`.
   */
  async addEstimate(data: IAddEstimateRequest): Promise<IEstimate> {
    const response = await this.request.post(
      `${this.apiBaseUrl}${this.estimatePath}`,
      { headers: this.authHeaders, data }
    );
    await this.assertOk(response, `POST ${this.estimatePath}`);
    return (await response.json()) as IEstimate;
  }

  /**
   * Creates a new Estimate via the orchestrator endpoint.
   *
   * @param data - Orchestrator request payload.
   * @returns The created estimate including the server-assigned `id`.
   */
  async createEstimate(data: ICreateEstimateRequest): Promise<IEstimate> {
    const response = await this.request.post(
      `${this.apiBaseUrl}${this.orchestratorPath}`,
      { headers: this.authHeaders, data }
    );
    await this.assertOk(response, `POST ${this.orchestratorPath}`);
    return (await response.json()) as IEstimate;
  }

  /**
   * Deletes all estimates associated with a given project.
   *
   * Fetches the project's estimate list via the collection endpoint, then
   * issues a DELETE for each using the single-resource path.
   *
   * @param projectId - The project whose estimates should be removed.
   */
  async deleteAllEstimatesForProject(projectId: string): Promise<void> {
    const listUrl = `${this.apiBaseUrl}${this.estimatesPath}?projectId=${encodeURIComponent(projectId)}`;
    const listResponse = await this.request.get(listUrl, {
      headers: this.authHeaders,
    });
    await this.assertOk(listResponse, `GET ${this.estimatesPath}?projectId=${projectId}`);

    const estimates = (await listResponse.json()) as Array<{ id: string }>;
    for (const estimate of estimates) {
      await this.deleteEstimate(estimate.id);
    }
  }

  /**
   * Deletes a single estimate by its id.
   *
   * Uses `DELETE /estimatedata/estimate/{id}` (singular) — the same path the
   * Angular `EstimateService.delete()` uses. The plural collection path
   * `/estimatedata/estimates/{id}` returns 404.
   *
   * @param estimateId - The server-assigned estimate identifier (UUID).
   */
  async deleteEstimate(estimateId: string): Promise<void> {
    const path = `${this.estimatePath}/${encodeURIComponent(estimateId)}`;
    const response = await this.request.delete(
      `${this.apiBaseUrl}${path}`,
      { headers: this.authHeaders }
    );
    await this.assertOk(response, `DELETE ${path}`);
  }

  /**
   * Deletes a single estimate line item.
   *
   * @param estimateId - The estimate to target.
   * @param lineItemId - The line item to delete.
   */
  async deleteLineItem(estimateId: string, lineItemId: string): Promise<void> {
    const path = `/estimatelineitem/estimates/${encodeURIComponent(estimateId)}/lineitems/${encodeURIComponent(lineItemId)}`;
    const response = await this.request.delete(
      `${this.apiBaseUrl}${path}`,
      { headers: this.authHeaders }
    );
    await this.assertOk(response, `DELETE ${path}`);
  }
}
