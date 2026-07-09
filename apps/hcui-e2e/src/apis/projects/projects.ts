import type { APIRequestContext, APIResponse } from "@playwright/test";
import type { IProject, ICreateProjectRequest } from "../../core/configuration/types";

/**
 * API client for the Projects resource.
 *
 * Uses Playwright's `APIRequestContext` so every request is handled within
 * the test's network isolation boundary (retries, tracing, HAR capture, etc.).
 *
 * Authentication is performed via a Bearer token extracted from the saved
 * Cognito storageState — see `src/auth/token-helper.ts`.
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
   * Why an explicit per-request timeout
   *   `APIRequestContext.post()` inherits Playwright's `actionTimeout`
   *   (10 s) when the context is created inside a test fixture.
   *   Trimble Connect Stage (`app.stage.connect.trimble.com`) is
   *   intermittently slow — direct curl probes against
   *   `/tc/api/2.0/projects` have observed 10.5 s response times on
   *   normal-load days. Sticking with the 10 s default makes the
   *   `sharedTakeoffEstimate` fixture race the backend on every
   *   worker startup. 60 s is a defensive ceiling that covers
   *   observed slow days without masking a genuinely dead backend
   *   (the 90 s saga deadline in `Estimates.waitForEstimateByName`
   *   sits above this so a slow create still has room to complete
   *   without the LIST poll giving up first).
   *
   * @param data - Project fields for the create request.
   * @returns The created project including the server-assigned `id`.
   */
  async createProject(data: ICreateProjectRequest): Promise<IProject> {
    const response = await this.request.post(`${this.apiBaseUrl}${this.projectsPath}`, {
      headers: this.authHeaders,
      data,
      timeout: 60_000,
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
   * Returns every TC project visible to the authenticated user.
   *
   * The Trimble Connect API may return either a plain array `[...]` or a
   * paginated envelope (`{ projects:[...] }` / `{ data:[...] }` / `{ items:[...] }`).
   * All known shapes are handled; an unexpected shape logs a warning and
   * returns an empty array so callers in best-effort cleanup paths do not abort.
   */
  async listProjects(): Promise<IProject[]> {
    const url = `${this.apiBaseUrl}${this.projectsPath}`;
    const response = await this.request.get(url, { headers: this.authHeaders });
    if (!response.ok()) {
      console.warn(
        `[Projects API] listProjects: GET ${this.projectsPath} returned ${response.status()} — skipping project sweep.`
      );
      return [];
    }
    const parsed = (await response.json()) as unknown;
    if (Array.isArray(parsed)) return parsed as IProject[];
    if (parsed && typeof parsed === 'object') {
      const env = parsed as Record<string, unknown>;
      const inner = env['projects'] ?? env['data'] ?? env['items'];
      if (Array.isArray(inner)) return inner as IProject[];
    }
    console.warn(
      `[Projects API] listProjects: unexpected response shape (typeof=${typeof parsed}). Returning empty list.`
    );
    return [];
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
