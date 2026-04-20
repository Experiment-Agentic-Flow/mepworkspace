import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { withApiMessagesContext } from '@hcworkspace/fabui/shared/api-messages/data-access';
import { Workshop } from '@hcworkspace/fabui/shared/settings';
import { map, Observable, of } from 'rxjs';
import { SettingsDataAccessConfig } from '../config/settings.config';

interface SearchWorkshopsResponse {
  items: Workshop[] | null;
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  private readonly httpClient = inject(HttpClient);
  private readonly dataAccessConfig = inject(SettingsDataAccessConfig);

  getWorkshops(apiMessagesContext?: string): Observable<Workshop[]> {
    // TODO: Replace with real API call once backend is ready. Mocked response for now.
    return of([
      { id: '1', name: 'Fabrication Bay A' },
      { id: '2', name: 'Fabrication Bay B' },
      { id: '3', name: 'Assembly Floor' },
    ]);

    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient
      .post<SearchWorkshopsResponse>(`${this.dataAccessConfig.corsaApiUrl}/workshop/search`, null, options)
      .pipe(map((result) => result.items ?? []));
  }

  createWorkshop(request: { name: string }, apiMessagesContext?: string): Observable<Workshop> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.post<Workshop>(`${this.dataAccessConfig.corsaApiUrl}/workshop`, request, options);
  }

  updateWorkshop(id: string, request: { name: string }, apiMessagesContext?: string): Observable<Workshop> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.put<Workshop>(`${this.dataAccessConfig.corsaApiUrl}/workshop/${id}`, request, options);
  }

  deleteWorkshop(id: string, apiMessagesContext?: string): Observable<void> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.delete<void>(`${this.dataAccessConfig.corsaApiUrl}/workshop/${id}`, options);
  }

  private buildContextOptions(apiMessagesContext?: string): { context?: ReturnType<typeof withApiMessagesContext> } {
    return !!apiMessagesContext ? { context: withApiMessagesContext(apiMessagesContext) } : {};
  }
}
