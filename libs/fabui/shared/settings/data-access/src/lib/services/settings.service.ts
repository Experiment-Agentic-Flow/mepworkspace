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

  private buildContextOptions(apiMessagesContext?: string): { context?: ReturnType<typeof withApiMessagesContext> } {
    return !!apiMessagesContext ? { context: withApiMessagesContext(apiMessagesContext) } : {};
  }
}
