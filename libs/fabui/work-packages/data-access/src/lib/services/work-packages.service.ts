import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { withApiMessagesContext } from '@hcworkspace/fabui/shared/api-messages/data-access';
import {
  ICreateWorkPackageRequest,
  ISearchWorkPackagesRequest,
  IUpdateWorkPackageRequest,
  IWorkPackage,
  PaginationMetadata,
} from '@hcworkspace/fabui/work-packages/model';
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

type SearchWorkshopsResponse = PaginatedResponse<WorkshopResponse>;

export type SearchWorkPackagesResponse = PaginatedResponse<IWorkPackage>;

@Injectable({ providedIn: 'root' })
export class WorkPackagesService {
  private readonly httpClient = inject(HttpClient);
  private readonly dataAccessConfig = inject(WorkPackagesDataAccessConfig);

  searchWorkPackages(
    request: ISearchWorkPackagesRequest,
    apiMessagesContext?: string
  ): Observable<PaginatedResponse<IWorkPackage>> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.post<PaginatedResponse<IWorkPackage>>(
      `${this.dataAccessConfig.corsaApiUrl}/workpackage/search`,
      request,
      options
    );
  }

  getWorkPackage(id: string, apiMessagesContext?: string): Observable<IWorkPackage> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.get<IWorkPackage>(`${this.dataAccessConfig.corsaApiUrl}/workpackage/${id}`, options);
  }

  // TODO: Backend does not support this endpoint yet (returns 404).
  // Uncomment and wire up once the /workpackage/creation-defaults endpoint is available.
  //
  // getCreationDefaults(
  //   projectId: string,
  //   prefix?: string,
  //   apiMessagesContext?: string
  // ): Observable<WorkPackageCreationDefaults> {
  //   const params: Record<string, string> = { projectId };
  //   if (prefix) {
  //     params['prefix'] = prefix;
  //   }
  //
  //   const options = {
  //     ...this.buildContextOptions(apiMessagesContext),
  //     params,
  //   };
  //
  //   return this.httpClient.get<WorkPackageCreationDefaults>(
  //     `${this.dataAccessConfig.corsaApiUrl}/workpackage/creation-defaults`,
  //     options
  //   );
  // }

  // Backward-compatible wrappers used by the current NgRx effects
  getWorkPackagesByProject(
    projectId: string,
    request: ISearchWorkPackagesRequest,
    apiMessagesContext?: string
  ): Observable<SearchWorkPackagesResponse> {
    return this.searchWorkPackages({ ...request, projectId }, apiMessagesContext);
  }

  // Backward-compatible wrappers used by the current NgRx effects
  getAllWorkPackages(
    request: ISearchWorkPackagesRequest,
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

    return this.httpClient.get<GetPicklistValuesResponse>(`${this.dataAccessConfig.corsaApiUrl}/picklists`, options).pipe(
      map((response) => {
        const picklist = response.picklists?.[0];
        return (picklist?.items ?? [])
          .map((item) => item.value)
          .filter((value): value is string => typeof value === 'string' && value.length > 0);
      })
    );
  }

  searchWorkshops(request: SearchWorkshopsRequest = {}, apiMessagesContext?: string): Observable<SearchWorkshopsResponse> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.post<SearchWorkshopsResponse>(`${this.dataAccessConfig.corsaApiUrl}/workshop/search`, request, options);
  }

  getWorkPackageTags(
    query?: string,
    pageIndex?: number,
    pageSize?: number,
    apiMessagesContext?: string
  ): Observable<string[]> {
    let params = new HttpParams().set('type', 'WorkPackage');

    if (query?.trim()) {
      params = params.set('query', query.trim());
    }
    if (pageIndex !== undefined) {
      params = params.set('pageIndex', pageIndex.toString());
    }
    if (pageSize !== undefined) {
      params = params.set('pageSize', pageSize.toString());
    }

    const options = {
      ...this.buildContextOptions(apiMessagesContext),
      params,
    };

    return this.httpClient.get<string[]>(`${this.dataAccessConfig.corsaApiUrl}/tags`, options);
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
