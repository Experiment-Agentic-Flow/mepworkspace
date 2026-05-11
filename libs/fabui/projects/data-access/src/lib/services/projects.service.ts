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
} from '@hcworkspace/fabui/projects/model';
import { withApiMessagesContext } from '@hcworkspace/fabui/shared/api-messages/data-access';
import { map, Observable, tap } from 'rxjs';
import { ProjectsDataAccessConfig } from '../config/projects.config';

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
    console.log(
      '\nProjectsService.searchProjects called with request:',
      request,
      'and apiMessagesContext:',
      apiMessagesContext
    ); //!MW!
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
    console.log(
      `\nProjectsService.getProjectGrouping called with request: ${JSON.stringify(request)}, and apiMessagesContext: ${apiMessagesContext}`
    ); //!MW!
    const options = this.buildContextOptions(apiMessagesContext);

    return this.httpClient
      .post<GroupedProjectsResponse>(`${this.dataAccessConfig.corsaApiUrl}/project/search/grouped`, request, options)
      .pipe(
        tap((result) => console.log('\nResponse from /project/search/grouped:', result)), //!MW!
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
    return this.httpClient.put<Project>(`${this.dataAccessConfig.corsaApiUrl}/project/${id}`, request, options);
  }

  deleteProject(id: string, apiMessagesContext?: string): Observable<void> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.delete<void>(`${this.dataAccessConfig.corsaApiUrl}/project/${id}`, options);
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
