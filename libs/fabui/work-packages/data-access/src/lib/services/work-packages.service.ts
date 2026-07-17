import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { withApiMessagesContext } from '@hcworkspace/fabui/shared/api-messages/data-access';
import {
  FilterElement,
  FilterGroup,
  GroupedSearchWorkPackagesRequest,
  GroupedSearchWorkPackagesResponse,
  ICreateWorkPackageRequest,
  IUpdateWorkPackageRequest,
  IWorkPackage,
  PaginationMetadata,
  SearchCriteria,
  SearchWorkPackagesRequest,
  SearchWorkPackagesResponse,
  WorkPackageCreationDefaults,
} from '@hcworkspace/fabui/work-packages/models';
import { map, Observable } from 'rxjs';
import { WorkPackagesDataAccessConfig } from '../config/work-packages.config';

export interface PaginatedResponse<T> {
  data?: T[];
  pagination?: PaginationMetadata;
}

interface PicklistItemResponse {
  value?: string | null;
}

interface PicklistResponse {
  items?: PicklistItemResponse[] | null;
}

interface GetPicklistValuesResponse {
  picklists?: PicklistResponse[] | null;
}

interface SearchWorkshopsRequest {
  keyword?: string | null;
  pagination?: {
    pageIndex?: number;
    pageSize?: number;
  };
}

interface WorkshopResponse {
  id?: string | null;
  name?: string | null;
}

type JsonPatchOperationType = 'replace' | 'remove';

interface PatchOperation {
  op: JsonPatchOperationType;
  path: string;
  value?: unknown;
}

interface PatchWorkPackageRequest {
  operations: PatchOperation[];
}

@Injectable({ providedIn: 'root' })
export class WorkPackagesService {
  private readonly httpClient = inject(HttpClient);
  private readonly dataAccessConfig = inject(WorkPackagesDataAccessConfig);

  searchWorkPackages(
    request: SearchWorkPackagesRequest,
    apiMessagesContext?: string
  ): Observable<SearchWorkPackagesResponse> {
    const options = this.buildContextOptions(apiMessagesContext);

    return this.httpClient
      .post<SearchWorkPackagesResponse>(`${this.dataAccessConfig.corsaApiUrl}/workpackage/search`, request, options)
      .pipe(
        map((result) => ({
          ...result,
          data: result.data ?? [],
          pagination: result.pagination ?? {},
        }))
      );
  }

  getWorkPackageGrouping(
    request: GroupedSearchWorkPackagesRequest,
    apiMessagesContext?: string
  ): Observable<GroupedSearchWorkPackagesResponse> {
    const options = this.buildContextOptions(apiMessagesContext);

    return this.httpClient
      .post<GroupedSearchWorkPackagesResponse>(
        `${this.dataAccessConfig.corsaApiUrl}/workpackage/search/grouped`,
        request,
        options
      )
      .pipe(
        map((result) => ({
          ...result,
          data: result.data ?? [],
          pagination: result.pagination ?? {},
        }))
      );
  }

  getWorkPackage(id: string, apiMessagesContext?: string): Observable<IWorkPackage> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.get<IWorkPackage>(`${this.dataAccessConfig.corsaApiUrl}/workpackage/${id}`, options);
  }

  getCreationDefaults(
    projectId: string,
    prefix?: string,
    apiMessagesContext?: string
  ): Observable<WorkPackageCreationDefaults> {
    const params: Record<string, string> = { projectId };
    if (prefix) {
      params['prefix'] = prefix;
    }

    const options = {
      ...this.buildContextOptions(apiMessagesContext),
      params,
    };

    return this.httpClient.get<WorkPackageCreationDefaults>(
      `${this.dataAccessConfig.corsaApiUrl}/workpackage/creation-defaults`,
      options
    );
  }

  /**
   * Search work packages filtered by project ID.
   * @param projectId - The project ID to filter by
   * @param request - The search request (additional filters are merged via AND)
   * @param apiMessagesContext - Optional API messages context
   */
  getWorkPackagesByProject(
    projectId: string,
    request: SearchWorkPackagesRequest,
    apiMessagesContext?: string
  ): Observable<SearchWorkPackagesResponse> {
    // Build project ID filter condition
    const projectIdCondition = {
      field: 'project.id',
      operator: 'eq',
      values: [projectId],
    };

    // Merge with existing filters using AND logic
    const existingProjectFilters: FilterElement[] = request.search?.filters
      ? [
          {
            group: request.search.filters.group,
            conditions: request.search.filters.conditions,
          },
        ]
      : [];

    const mergedFilters: FilterGroup = {
      group: 'AND',
      conditions: [projectIdCondition, ...existingProjectFilters],
    };

    const updatedSearch: SearchCriteria = {
      ...(request.search ?? {}),
      filters: mergedFilters,
    };

    const updatedRequest: SearchWorkPackagesRequest = {
      ...request,
      search: updatedSearch,
    };

    return this.searchWorkPackages(updatedRequest, apiMessagesContext);
  }

  // Backward-compatible wrappers used by the current NgRx effects
  getAllWorkPackages(
    request: SearchWorkPackagesRequest,
    apiMessagesContext?: string
  ): Observable<SearchWorkPackagesResponse> {
    return this.searchWorkPackages(request, apiMessagesContext);
  }

  createWorkPackage(request: ICreateWorkPackageRequest, apiMessagesContext?: string): Observable<IWorkPackage> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.post<IWorkPackage>(`${this.dataAccessConfig.corsaApiUrl}/workpackage`, request, options);
  }

  updateWorkPackage(
    id: string,
    request: IUpdateWorkPackageRequest,
    apiMessagesContext?: string
  ): Observable<IWorkPackage> {
    const options = this.buildContextOptions(apiMessagesContext);
    const patchRequest = this.toPatchWorkPackageRequest(request);

    return this.httpClient.patch<IWorkPackage>(
      `${this.dataAccessConfig.corsaApiUrl}/workpackage/${id}`,
      patchRequest,
      options
    );
  }

  deleteWorkPackage(id: string, apiMessagesContext?: string): Observable<void> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.delete<void>(`${this.dataAccessConfig.corsaApiUrl}/workpackage/${id}`, options);
  }

  getWorkPackageStatuses(apiMessagesContext?: string): Observable<string[]> {
    const params = new HttpParams().append('list', 'workpackageStatus');
    const options = {
      ...this.buildContextOptions(apiMessagesContext),
      params,
    };

    return this.httpClient
      .get<GetPicklistValuesResponse>(`${this.dataAccessConfig.corsaApiUrl}/picklists`, options)
      .pipe(
        map((response) => {
          const picklist = response.picklists?.[0];
          return (picklist?.items ?? [])
            .map((item) => item.value)
            .filter((value): value is string => typeof value === 'string' && value.length > 0);
        })
      );
  }

  searchWorkshops(
    request: SearchWorkshopsRequest = {},
    apiMessagesContext?: string
  ): Observable<PaginatedResponse<WorkshopResponse>> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.post<PaginatedResponse<WorkshopResponse>>(
      `${this.dataAccessConfig.corsaApiUrl}/workshop/search`,
      request,
      options
    );
  }

  private toPatchWorkPackageRequest(request: IUpdateWorkPackageRequest): PatchWorkPackageRequest {
    const operations: PatchOperation[] = [];
    this.addPatchOperation(operations, 'dueDate', request.dueDate);
    this.addPatchOperation(operations, 'status', request.status);
    this.addPatchOperation(operations, 'workshopId', request.workshopId);
    this.addPatchOperation(operations, 'description', request.description);
    this.addPatchOperation(operations, 'vdcDueDate', request.vdcDueDate);
    this.addPatchOperation(operations, 'fabricationStartDate', request.fabricationStartDate);
    this.addPatchOperation(operations, 'tags', request.tags);

    return { operations };
  }

  private addPatchOperation(operations: PatchOperation[], field: string, value: unknown): void {
    if (value === undefined) {
      return;
    }

    if (value === null) {
      operations.push({
        op: 'remove',
        path: `/${field}`,
      });
      return;
    }

    operations.push({
      op: 'replace',
      path: `/${field}`,
      value,
    });
  }

  private buildContextOptions(apiMessagesContext?: string): { context?: ReturnType<typeof withApiMessagesContext> } {
    return apiMessagesContext ? { context: withApiMessagesContext(apiMessagesContext) } : {};
  }
}
