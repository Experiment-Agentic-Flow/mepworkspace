import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CreateProjectRequest,
  GroupedProjectsRequest,
  GroupedProjectsResponse,
  Project,
  SearchProjectsRequest,
  SearchProjectsResponse,
  UpdateProjectRequest,
} from '@hcworkspace/fabui/projects/models';
import { withApiMessagesContext } from '@hcworkspace/fabui/shared/api-messages/data-access';
import { map, Observable } from 'rxjs';
import { ProjectsDataAccessConfig } from '../config/projects.config';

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
      .post<SearchProjectsResponse>(`${this.dataAccessConfig.corsaApiUrl}/project/search`, request, options)
      .pipe(
        map((result) => ({
          ...result,
          data: result.data ?? [],
          pagination: result.pagination ?? {},
          totalProjectCount: result.pagination?.totalItems ?? 0, //available in pagination metadata
          totalAssembliesCount: result.totalAssembliesCount ?? 0,
          totalActiveProjects: result.totalActiveProjects ?? 0,
          totalAvgCompletion: result.totalAvgCompletion ?? 0,
        }))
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
    return this.httpClient.get<Project>(`${this.dataAccessConfig.corsaApiUrl}/project/${id}`, options);
  }

  createProject(request: CreateProjectRequest, apiMessagesContext?: string): Observable<Project> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.post<Project>(`${this.dataAccessConfig.corsaApiUrl}/project`, request, options);
  }

  updateProject(id: string, request: UpdateProjectRequest, apiMessagesContext?: string): Observable<Project> {
    const options = this.buildContextOptions(apiMessagesContext);
    const patchRequest = this.toPatchProjectRequest(request);
    return this.httpClient.patch<Project>(`${this.dataAccessConfig.corsaApiUrl}/project/${id}`, patchRequest, options);
  }

  deleteProject(id: string, apiMessagesContext?: string): Observable<void> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.delete<void>(`${this.dataAccessConfig.corsaApiUrl}/project/${id}`, options);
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
    this.addPatchOperation(operations, 'projectPhoto', request.projectPhoto);
    this.addPatchOperation(operations, 'estimatedCompletion', request.estimatedCompletion);
    this.addPatchOperation(operations, 'actualCompletion', request.actualCompletion);
    this.addPatchOperation(operations, 'suffix', request.suffix);
    this.addPatchOperation(operations, 'tags', request.tags);
    // trimbleConnect is managed separately via TC sync/link; never patch it here
    this.addPatchOperation(operations, 'projectManagement', request.projectManagement);
    // API expects a string ID, not the full association object
    const gcValue = request.generalContractor === undefined ? undefined : (request.generalContractor?.id ?? null);
    this.addPatchOperation(operations, 'generalContractor', gcValue);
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
