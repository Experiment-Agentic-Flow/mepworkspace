import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { withApiMessagesContext } from '@hcworkspace/fabui/shared/api-messages/data-access';
import {
  IAssembly,
  IAssemblyCreationDefaults,
  ICreateAssemblyRequest,
  IPaginatedResponse,
  IPatchAssemblyRequest,
  ISearchAssembliesRequest,
  PaginationMetadata,
} from '@hcworkspace/fabui/assemblies/model';
import { Observable } from 'rxjs';
import { AssembliesDataAccessConfig } from '../config/assemblies.config';

// ─── Assembly keyword search fields (per Swagger spec) ───────────────────────

const ASSEMBLY_KEYWORD_FIELDS = ['domain', 'name', 'prefix', 'project.name', 'source', 'status'] as const;

// ─── API request types matching Corsa SearchAssembliesRequest schema ──────────

interface ApiKeywordSearch {
  value: string;
  fields?: string[] | null;
}

interface ApiFilterElement {
  field?: string;
  operator?: string;
  values?: unknown[];
  group?: string;
  conditions?: ApiFilterElement[];
}

interface ApiFilterGroup {
  group: string;
  conditions: ApiFilterElement[];
}

interface ApiSearchCriteria {
  keyword?: ApiKeywordSearch;
  filters?: ApiFilterGroup;
}

interface ApiSortField {
  field: string;
  order: string;
}

interface ApiSearchAssembliesRequest {
  search?: ApiSearchCriteria;
  pagination: PaginationMetadata;
  sort?: ApiSortField[] | null;
}

// ─── Service ─────────────────────────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class AssembliesService {
  private readonly httpClient = inject(HttpClient);
  private readonly dataAccessConfig = inject(AssembliesDataAccessConfig);

  searchAssemblies(
    request: ISearchAssembliesRequest,
    apiMessagesContext?: string
  ): Observable<IPaginatedResponse<IAssembly>> {
    const body = this.toApiSearchRequest(request);
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.post<IPaginatedResponse<IAssembly>>(
      `${this.dataAccessConfig.corsaApiUrl}/assembly/search`,
      body,
      options
    );
  }

  getAssembly(id: string, apiMessagesContext?: string): Observable<IAssembly> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.get<IAssembly>(`${this.dataAccessConfig.corsaApiUrl}/assembly/${id}`, options);
  }

  getCreationDefaults(
    projectId: string,
    prefix?: string,
    apiMessagesContext?: string
  ): Observable<IAssemblyCreationDefaults> {
    let params = new HttpParams().set('projectId', projectId);
    if (prefix) {
      params = params.set('prefix', prefix);
    }

    const options = {
      ...this.buildContextOptions(apiMessagesContext),
      params,
    };

    return this.httpClient.get<IAssemblyCreationDefaults>(
      `${this.dataAccessConfig.corsaApiUrl}/assembly/creation-defaults`,
      options
    );
  }

  createAssembly(request: ICreateAssemblyRequest, apiMessagesContext?: string): Observable<IAssembly> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.post<IAssembly>(`${this.dataAccessConfig.corsaApiUrl}/assembly`, request, options);
  }

  patchAssembly(id: string, request: IPatchAssemblyRequest, apiMessagesContext?: string): Observable<IAssembly> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.patch<IAssembly>(`${this.dataAccessConfig.corsaApiUrl}/assembly/${id}`, request, options);
  }

  deleteAssembly(id: string, apiMessagesContext?: string): Observable<void> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.delete<void>(`${this.dataAccessConfig.corsaApiUrl}/assembly/${id}`, options);
  }

  // ─── Private helpers ───────────────────────────────────────────────────────

  private toApiSearchRequest(request: ISearchAssembliesRequest): ApiSearchAssembliesRequest {
    const conditions: ApiFilterElement[] = [];

    if (request.projectId) {
      conditions.push({ field: 'project.id', operator: 'eq', values: [request.projectId] });
    }
    if (request.statuses?.length) {
      conditions.push({ field: 'status', operator: 'in', values: request.statuses });
    }
    if (request.sources?.length) {
      conditions.push({ field: 'source', operator: 'in', values: request.sources });
    }

    const search: ApiSearchCriteria = {};

    if (request.keyword) {
      search.keyword = { value: request.keyword, fields: [...ASSEMBLY_KEYWORD_FIELDS] };
    }
    if (conditions.length) {
      search.filters = { group: 'AND', conditions };
    }

    return {
      ...(Object.keys(search).length ? { search } : {}),
      pagination: request.pagination,
      ...(request.sort ? { sort: [{ field: request.sort.field, order: request.sort.direction }] } : {}),
    };
  }

  private buildContextOptions(apiMessagesContext?: string): object {
    return apiMessagesContext ? withApiMessagesContext(apiMessagesContext) : {};
  }
}
