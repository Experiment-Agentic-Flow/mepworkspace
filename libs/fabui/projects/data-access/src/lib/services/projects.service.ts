import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CreateProjectRequest,
  GroupedProjectsRequest,
  GroupedProjectsResponse,
  Project,
  ProjectImageUpload,
  SearchProjectsRequest,
  SearchProjectsResponse,
  UpdateProjectRequest,
} from '@hcworkspace/fabui/projects/models';
import { withApiMessagesContext } from '@hcworkspace/fabui/shared/api-messages/data-access';
import { catchError, map, Observable, of, switchMap } from 'rxjs';
import { ProjectsDataAccessConfig } from '../config/projects.config';

/**
 * Internal type for Corsa API response that includes projectImage field.
 * This is mapped to Project (which uses projectPhoto) before returning to consumers.
 */
interface ProjectApiResponse extends Project {
  projectImage?: {
    downloadUrl?: string | null;
  } | null;
}

type JsonPatchOperationType = 'replace' | 'remove';

interface PatchOperation {
  op: JsonPatchOperationType;
  path: string;
  value?: unknown;
}

interface PatchProjectRequest {
  operations: PatchOperation[];
}

@Injectable({ providedIn: 'root' })
export class ProjectsService {
  private readonly httpClient = inject(HttpClient);
  private dataAccessConfig: ProjectsDataAccessConfig = inject(ProjectsDataAccessConfig);

  // Get Trimble Connect projects
  getTCProjects(): Observable<{ id: string; name: string }[]> {
    return this.httpClient.get<{ id: string; name: string }[]>(
      `${this.dataAccessConfig.corsaApiUrl}/project/connectProjects`
    );
  }

  // Search for Corsa projects
  searchProjects(request: SearchProjectsRequest, apiMessagesContext?: string): Observable<SearchProjectsResponse> {
    const options = this.buildContextOptions(apiMessagesContext);

    return this.httpClient
      .post<{
        data: ProjectApiResponse[];
        pagination?: any;
        totalProjectCount?: number;
        totalAssembliesCount?: number;
        totalActiveProjects?: number;
        totalAvgCompletion?: number;
      }>(`${this.dataAccessConfig.corsaApiUrl}/project/search`, request, options)
      .pipe(
        map((result) => {
          const response: SearchProjectsResponse = {
            ...result,
            data: (result.data ?? []).map((project) => this.transformProjectResponse(project)),
            pagination: result.pagination ?? {},
            totalProjectCount: result.pagination?.totalItems ?? 0,
            totalAssembliesCount: result.totalAssembliesCount ?? 0,
            totalActiveProjects: result.totalActiveProjects ?? 0,
            totalAvgCompletion: result.totalAvgCompletion ?? 0,
          };
          return response;
        })
      );
  }

  // Get Corsa projects grouping
  getProjectGrouping(
    request: GroupedProjectsRequest,
    apiMessagesContext?: string
  ): Observable<GroupedProjectsResponse> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient
      .post<GroupedProjectsResponse>(`${this.dataAccessConfig.corsaApiUrl}/project/search/grouped`, request, options)
      .pipe(
        map((result) => ({
          ...result,
          data: result.data ?? [],
        }))
      );
  }

  getProjectById(id: string, apiMessagesContext?: string): Observable<Project> {
    const options = this.buildContextOptions(apiMessagesContext);

    return this.httpClient
      .get<ProjectApiResponse>(
        `${this.dataAccessConfig.corsaApiUrl}/project/${id}?includeImageDownloadUrl=true`,
        options
      )
      .pipe(map((project) => this.transformProjectResponse(project)));
  }

  createProject(request: CreateProjectRequest, apiMessagesContext?: string): Observable<Project> {
    const options = this.buildContextOptions(apiMessagesContext);
    const transformedRequest = this.transformCreateProjectRequest(request);

    return this.httpClient
      .post<ProjectApiResponse>(`${this.dataAccessConfig.corsaApiUrl}/project`, transformedRequest, options)
      .pipe(
        switchMap((createdProject) => {
          // POST doesn't return projectImage.downloadUrl; refetch to get it when an image was uploaded
          if (createdProject.id && transformedRequest.projectImageUpload) {
            return this.getProjectById(createdProject.id, apiMessagesContext).pipe(
              catchError(() => of(this.transformProjectResponse(createdProject)))
            );
          }
          return of(this.transformProjectResponse(createdProject));
        })
      );
  }

  updateProject(id: string, request: UpdateProjectRequest, apiMessagesContext?: string): Observable<Project> {
    const options = this.buildContextOptions(apiMessagesContext);
    const patchRequest = this.toPatchProjectRequest(request);

    return this.httpClient
      .patch<ProjectApiResponse>(`${this.dataAccessConfig.corsaApiUrl}/project/${id}`, patchRequest, options)
      .pipe(map((updatedProject) => this.transformProjectResponse(updatedProject)));
  }

  deleteProject(id: string, apiMessagesContext?: string): Observable<void> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.delete<void>(`${this.dataAccessConfig.corsaApiUrl}/project/${id}`, options);
  }

  /**
   * Transform ProjectApiResponse to Project by mapping projectImage.downloadUrl to projectPhoto.
   * This allows consumers to continue using projectPhoto field while Corsa API returns projectImage.
   */
  private transformProjectResponse(apiResponse: ProjectApiResponse): Project {
    const project: Project = { ...apiResponse };

    // Map projectImage.downloadUrl to projectPhoto if available
    if (apiResponse.projectImage?.downloadUrl) {
      project.projectPhoto = apiResponse.projectImage.downloadUrl;
    } else if (!apiResponse.projectPhoto) {
      // If neither projectImage nor projectPhoto exists, keep it null
      project.projectPhoto = null;
    }

    return project;
  }

  /**
   * Transform CreateProjectRequest to convert projectPhoto data URL to projectImageUpload object.
   * Extracts contentType from data URL and generates filename from extension.
   */
  private transformCreateProjectRequest(
    request: CreateProjectRequest
  ): CreateProjectRequest & { projectImageUpload?: ProjectImageUpload } {
    const transformedRequest = { ...request } as any;

    if (request.projectPhoto) {
      // Delete the old field - we'll replace it with projectImageUpload
      delete transformedRequest.projectPhoto;

      // Extract contentType and base64 from data URL
      const { contentType, contentBase64 } = this.parseDataUrl(request.projectPhoto);

      if (contentBase64 && contentType) {
        // Generate filename from content type (e.g., 'image/png' -> 'project-image.png')
        const fileName = this.generateFileName(contentType);

        const projectImageUpload: ProjectImageUpload = {
          fileName,
          contentType,
          contentBase64,
        };

        transformedRequest.projectImageUpload = projectImageUpload;
      }
    }

    return transformedRequest;
  }

  /**
   * Parse a data URL to extract contentType and base64 content.
   * Expected format: 'data:image/png;base64,iVBORw0KGgo...'
   */
  private parseDataUrl(dataUrl: string): { contentType: string | null; contentBase64: string | null } {
    if (!dataUrl || !dataUrl.startsWith('data:')) {
      return { contentType: null, contentBase64: null };
    }

    const parts = dataUrl.split(',');
    if (parts.length !== 2) {
      return { contentType: null, contentBase64: null };
    }

    const header = parts[0]; // 'data:image/png;base64'
    const contentBase64 = parts[1]; // 'iVBORw0KGgo...'

    // Extract contentType from header: 'data:image/png;base64' -> 'image/png'
    const contentTypeMatch = header.match(/data:([^;]+);base64/);
    const contentType = contentTypeMatch ? contentTypeMatch[1] : null;

    return { contentType, contentBase64: contentBase64 || null };
  }

  /**
   * Generate a filename from content type.
   * Example: 'image/png' -> 'project-image.png'
   */
  private generateFileName(contentType: string): string {
    const mimeToExt: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/jpg': 'jpg',
      'image/png': 'png',
      'image/gif': 'gif',
      'image/webp': 'webp',
      'image/bmp': 'bmp',
    };

    const ext = mimeToExt[contentType.toLowerCase()] || 'jpg';
    return `project-image.${ext}`;
  }

  private toPatchProjectRequest(request: UpdateProjectRequest): PatchProjectRequest {
    const operations: PatchOperation[] = [];
    this.addPatchOperation(operations, 'name', request.name);
    this.addPatchOperation(operations, 'sequence', request.sequence);
    this.addPatchOperation(operations, 'status', request.status);
    this.addPatchOperation(operations, 'description', request.description);
    this.addPatchOperation(operations, 'projectType', request.projectType);
    this.addPatchOperation(operations, 'startDate', request.startDate);
    this.addPatchOperation(operations, 'color', request.color);
    this.addPatchOperation(operations, 'company', request.company);
    this.addPatchOperation(operations, 'jobsiteAddress', request.jobsiteAddress);
    this.addPatchOperation(operations, 'notes', request.notes);
    this.addPatchOperation(operations, 'number', request.number);
    this.addPatchOperation(operations, 'prefix', request.prefix);
    this.addPatchOperation(operations, 'estimatedCompletion', request.estimatedCompletion);
    this.addPatchOperation(operations, 'actualCompletion', request.actualCompletion);
    this.addPatchOperation(operations, 'suffix', request.suffix);
    this.addPatchOperation(operations, 'tags', request.tags);
    // trimbleConnect is managed separately via TC sync/link; never patch it here
    this.addPatchOperation(operations, 'projectManagement', request.projectManagement);
    // API expects a string ID, not the full association object
    const gcValue = request.generalContractor === undefined ? undefined : (request.generalContractor?.id ?? null);
    this.addPatchOperation(operations, 'generalContractor', gcValue);
    if (request.projectPhoto !== undefined) {
      if (request.projectPhoto === null) {
        operations.push({ op: 'remove', path: '/projectImage' });
      } else {
        const { contentType, contentBase64 } = this.parseDataUrl(request.projectPhoto);
        if (contentBase64 && contentType) {
          operations.push({
            op: 'replace',
            path: '/projectImage',
            value: { fileName: this.generateFileName(contentType), contentType, contentBase64 },
          });
        }
      }
    }
    return { operations };
  }

  private addPatchOperation(operations: PatchOperation[], field: string, value: unknown): void {
    if (value === undefined) {
      return;
    }

    if (value === null) {
      operations.push({ op: 'remove', path: `/${field}` });
      return;
    }

    operations.push({ op: 'replace', path: `/${field}`, value });
  }

  private buildContextOptions(apiMessagesContext?: string): { context?: ReturnType<typeof withApiMessagesContext> } {
    if (!apiMessagesContext) {
      return {};
    }

    return {
      context: withApiMessagesContext(apiMessagesContext),
    };
  }
}
