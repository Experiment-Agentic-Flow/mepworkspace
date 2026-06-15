import type { APIRequestContext, APIResponse } from "@playwright/test";

/**
 * Shape of a Project resource returned by the Projects API (GET response).
 */
export interface IProject {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly license?: {
    readonly id: string;
    readonly [key: string]: unknown;
  };
}

/**
 * Request body sent to POST /tc/api/2.0/projects.
 */
export interface ICreateProjectRequest {
  id: string | null;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  licenseId: string;
}

/**
 * API client for the Projects resource.
 *
 * Uses Playwright's `APIRequestContext` so every request is handled within
 * the test's network isolation boundary (retries, tracing, HAR capture, etc.).
 *
 * Authentication is performed via a Bearer token extracted from the saved
 * storageState — see `src/auth/token-helper.ts`.
 */
export class Projects {
  private readonly request: APIRequestContext;
  private readonly bearerToken: string;
  private readonly apiBaseUrl: string;

  /** Versioned path prefix for all Projects API endpoints. */
  private readonly projectsPath = "/tc/api/2.0/projects";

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
    };
  }

  /**
   * Asserts that the response has a 2xx status and returns it.
   * Includes the response body in the error message for easier debugging.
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
        `[Projects API] ${context} failed with status ${response.status()}: ${body}${hint}`
      );
    }
    return response;
  }

  /**
   * Creates a new Project via POST.
   *
   * @param data - Project fields for the create request.
   * @returns The created project including the server-assigned `id`.
   */
  async createProject(data: ICreateProjectRequest): Promise<IProject> {
    const response = await this.request.post(`${this.apiBaseUrl}${this.projectsPath}`, {
      headers: this.authHeaders,
      data,
    });
    await this.assertOk(response, `POST ${this.projectsPath}`);
    return (await response.json()) as IProject;
  }

  /**
   * Retrieves a Project by its id via GET.
   *
   * @param id - The server-assigned project identifier.
   * @returns The project resource.
   */
  async getProject(id: string): Promise<IProject> {
    const response = await this.request.get(
      `${this.apiBaseUrl}${this.projectsPath}/${encodeURIComponent(id)}`,
      { headers: this.authHeaders }
    );
    await this.assertOk(response, `GET ${this.projectsPath}/${id}`);
    return (await response.json()) as IProject;
  }

  /**
   * Deletes a Project by its id via DELETE.
   *
   * @param id - The server-assigned project identifier.
   */
  async deleteProject(id: string): Promise<void> {
    const response = await this.request.delete(
      `${this.apiBaseUrl}${this.projectsPath}/${encodeURIComponent(id)}`,
      { headers: this.authHeaders }
    );
    await this.assertOk(response, `DELETE ${this.projectsPath}/${id}`);
  }
}
