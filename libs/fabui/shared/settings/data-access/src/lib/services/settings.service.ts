import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { withApiMessagesContext } from '@hcworkspace/fabui/shared/api-messages/data-access';
import { Workshop } from '@hcworkspace/fabui/shared/settings';
import { map, Observable } from 'rxjs';
import { SettingsDataAccessConfig } from '../config/settings.config';
import { createReplaceJsonPatchOperation, JSON_PATCH_CONTENT_TYPE } from '../utils/json-patch.util';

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
    return this.httpClient
      .post<GetWorkshopsResponse>(`${this.dataAccessConfig.corsaApiUrl}/workshop/search`, {}, options)
      .pipe(map((result) => result.data ?? []));
  }

  createWorkshop(request: { name: string }, apiMessagesContext?: string): Observable<Workshop> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.post<Workshop>(`${this.dataAccessConfig.corsaApiUrl}/workshop`, request, options);
  }

  updateWorkshop(id: string, request: { name: string }, apiMessagesContext?: string): Observable<Workshop> {
    // Leave this alert in until the PATCH endpoint is implemented, to avoid confusion about the fact that the name change won't be persisted.
    alert('Note that Workshop update is currently not supported by the API.');
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.put<Workshop>(`${this.dataAccessConfig.corsaApiUrl}/workshop/${id}`, request, options);
  }

  patchWorkshopName(id: string, name: string, apiMessagesContext?: string): Observable<Workshop> {
    const patch = [createReplaceJsonPatchOperation('name', name)];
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
