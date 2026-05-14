import { inject, Injectable } from '@angular/core';
import { GeneralContractor } from '@hcworkspace/fabui/shared/settings';
import { Observable, of } from 'rxjs';
import { SettingsDataAccessConfig } from '../..';
import { HttpClient } from '@angular/common/http';

const MOCK_GENERAL_CONTRACTORS: GeneralContractor[] = [
  { id: 'gc-1', name: 'Alpha Mechanical' },
  { id: 'gc-2', name: 'Alpha Electric' },
  { id: 'gc-3', name: 'Beta Plumbing' },
];

@Injectable({
  providedIn: 'root',
})
export class GeneralContractorService {

  private readonly httpClient = inject(HttpClient);
  private readonly dataAccessConfig = inject(SettingsDataAccessConfig);

  private readonly useMockData = true;

  searchGeneralContractors(nameFilter?: string, apiMessagesContext?: string): Observable<GeneralContractor[]> {
    void apiMessagesContext;

    // Real backend request is not ready yet.
    if (!this.useMockData) {

      // const options = this.buildContextOptions(apiMessagesContext);
      // const requestBody = nameFilter
      //   ? {
      //       keyword: {
      //         value: nameFilter,
      //         fields: ['name'],
      //       },
      //     }
      //   : {};
      //
      // return this.httpClient
      //   .post<SearchGeneralContractorsResponse>(`${this.dataAccessConfig.corsaApiUrl}/general-contractor/search`, requestBody, options)
      //   .pipe(map((result) => result.items ?? []));

      return of([]);
    }

    // TODO: Replace this temporary mock response when the backend general-contractor endpoints are ready.
    const normalizedFilter = nameFilter?.trim().toLowerCase();
    const result = normalizedFilter
      ? MOCK_GENERAL_CONTRACTORS.filter((item) => item.name.toLowerCase().includes(normalizedFilter))
      : MOCK_GENERAL_CONTRACTORS;

    return of(result);
  }

  createGeneralContractor(name: string, apiMessagesContext?: string): Observable<GeneralContractor> {
    void apiMessagesContext;

    // Real backend request is not ready yet.
    if (!this.useMockData) {
      // const options = this.buildContextOptions(apiMessagesContext);
      // return this.httpClient.post<GeneralContractor>(`${this.dataAccessConfig.corsaApiUrl}/general-contractor`, { name }, options);

      return of({
        id: `mock-${name.trim().toLowerCase().replace(/\s+/g, '-')}`,
        name,
      });
    }

    // TODO: Replace this temporary mock response when the backend general-contractor endpoints are ready.
    return of({
      id: `mock-${name.trim().toLowerCase().replace(/\s+/g, '-')}`,
      name,
    });
  }
}
