import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { withApiMessagesContext } from '@hcworkspace/fabui/shared/api-messages/data-access';
import {
  FilterGroup,
  IIngestModelRequest,
  IIngestModelResponse,
  ISnapshotModelRequest,
  ISnapshotModelResponse,
  SearchModelsRequest,
  SearchModelsResponse,
} from '@hcworkspace/fabui/project-models/models';
import { map, Observable } from 'rxjs';
import { ProjectModelsDataAccessConfig } from '../config/project-models.config';

@Injectable({ providedIn: 'root' })
export class ProjectModelsService {
  private readonly httpClient = inject(HttpClient);
  private readonly dataAccessConfig = inject(ProjectModelsDataAccessConfig);

  syncModels(projectId: string, apiMessagesContext?: string): Observable<{ projectId: string }> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.post<{ projectId: string }>(
      `${this.dataAccessConfig.corsaApiUrl}/model/sync`,
      { projectId },
      options
    );
  }

  snapshotModel(request: ISnapshotModelRequest, apiMessagesContext?: string): Observable<ISnapshotModelResponse> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.post<ISnapshotModelResponse>(
      `${this.dataAccessConfig.corsaApiUrl}/model/snapshot`,
      request,
      options
    );
  }

  ingestModel(request: IIngestModelRequest, apiMessagesContext?: string): Observable<IIngestModelResponse> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.post<IIngestModelResponse>(
      `${this.dataAccessConfig.corsaApiUrl}/model/ingest`,
      request,
      options
    );
  }

  searchModels(request: SearchModelsRequest, apiMessagesContext?: string): Observable<SearchModelsResponse> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient
      .post<SearchModelsResponse>(`${this.dataAccessConfig.corsaApiUrl}/model/search`, request, options)
      .pipe(
        map((result) => ({
          ...result,
          data: result.data ?? [],
          pagination: result.pagination ?? {},
        }))
      );
  }

  searchModelsByProject(
    projectId: string,
    request: SearchModelsRequest,
    apiMessagesContext?: string
  ): Observable<SearchModelsResponse> {
    const projectIdCondition = {
      field: 'projectid',
      operator: 'eq',
      values: [projectId],
    };

    const existingConditions = request.search?.filters
      ? [{ group: request.search.filters.group, conditions: request.search.filters.conditions }]
      : [];

    const mergedFilters: FilterGroup = {
      group: 'AND',
      conditions: [projectIdCondition, ...existingConditions],
    };

    const updatedRequest: SearchModelsRequest = {
      ...request,
      search: {
        ...(request.search ?? {}),
        filters: mergedFilters,
      },
    };

    return this.searchModels(updatedRequest, apiMessagesContext);
  }

  private buildContextOptions(apiMessagesContext?: string): { context?: ReturnType<typeof withApiMessagesContext> } {
    return apiMessagesContext ? { context: withApiMessagesContext(apiMessagesContext) } : {};
  }
}
