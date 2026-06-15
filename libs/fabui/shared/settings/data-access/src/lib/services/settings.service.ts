import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { withApiMessagesContext } from '@hcworkspace/fabui/shared/api-messages/data-access';
import { Workshop } from '@hcworkspace/fabui/shared/settings/models';
import { map, Observable } from 'rxjs';
import { SettingsDataAccessConfig } from '../config/settings.config';
import { createReplaceJsonPatchOperation, JSON_PATCH_CONTENT_TYPE } from '../utils/json-patch.util';

interface GetWorkshopsRequest {
  pagination: {
    pageIndex: number;
    pageSize: number;
    totalItems: number;
  };
  sort: {
    field: string;
    order: 'asc' | 'desc';
  }[];
}

interface GetWorkshopsResponse {
  data: Workshop[];
}

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  private readonly httpClient = inject(HttpClient);
  private readonly dataAccessConfig = inject(SettingsDataAccessConfig);

  getWorkshops(apiMessagesContext?: string): Observable<Workshop[]> {
    const options = this.buildContextOptions(apiMessagesContext);
    const requestBody: GetWorkshopsRequest = {
      pagination: {
        pageIndex: 0,
        pageSize: 500,
        totalItems: 0,
      },
      sort: [
        {
          field: 'name',
          order: 'asc',
        },
      ],
    };
    return this.httpClient
      .post<GetWorkshopsResponse>(`${this.dataAccessConfig.corsaApiUrl}/workshop/search`, requestBody, options)
      .pipe(map((result) => result.data ?? []));
  }

  createWorkshop(request: { name: string }, apiMessagesContext?: string): Observable<Workshop> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.post<Workshop>(`${this.dataAccessConfig.corsaApiUrl}/workshop`, request, options);
  }

  patchWorkshopName(id: string, name: string, apiMessagesContext?: string): Observable<Workshop> {
    const patch = { operations: [createReplaceJsonPatchOperation('name', name)] };
    const options = {
      ...this.buildContextOptions(apiMessagesContext),
      headers: {
        'Content-Type': JSON_PATCH_CONTENT_TYPE,
      },
    };
    return this.httpClient.patch<Workshop>(`${this.dataAccessConfig.corsaApiUrl}/workshop/${id}`, patch, options);
  }

  deleteWorkshop(id: string, apiMessagesContext?: string): Observable<void> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.delete<void>(`${this.dataAccessConfig.corsaApiUrl}/workshop/${id}`, options);
  }

  private buildContextOptions(apiMessagesContext?: string): { context?: ReturnType<typeof withApiMessagesContext> } {
    return !!apiMessagesContext ? { context: withApiMessagesContext(apiMessagesContext) } : {};
  }
}
