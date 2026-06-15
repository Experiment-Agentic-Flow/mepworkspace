import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { withApiMessagesContext } from '@hcworkspace/fabui/shared/api-messages/data-access';
import { GeneralContractor } from '@hcworkspace/fabui/shared/settings/models';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { SettingsDataAccessConfig } from '../..';

interface SearchGeneralContractorsRequest {
  search?: {
    keyword?: {
      value: string;
      fields: string[];
    };
  };
  pagination: {
    pageIndex: number;
    pageSize: number;
  };
}

interface SearchGeneralContractorsResponse {
  data: GeneralContractor[];
}

@Injectable({
  providedIn: 'root',
})
export class GeneralContractorService {
  private readonly httpClient = inject(HttpClient);
  private readonly dataAccessConfig = inject(SettingsDataAccessConfig);

  searchGeneralContractors(nameFilter?: string, apiMessagesContext?: string): Observable<GeneralContractor[]> {
    const trimmedFilter = nameFilter?.trim();

    const requestBody: SearchGeneralContractorsRequest = {
      pagination: {
        pageIndex: 0,
        pageSize: 100,
      },
      ...(trimmedFilter && {
        search: {
          keyword: {
            value: trimmedFilter,
            fields: ['name'],
          },
        },
      }),
    };

    const options = this.buildContextOptions(apiMessagesContext);

    return this.httpClient
      .post<SearchGeneralContractorsResponse>(
        `${this.dataAccessConfig.corsaApiUrl}/generalcontractor/search`,
        requestBody,
        options
      )
      .pipe(map((result) => result.data ?? []));
  }

  createGeneralContractor(name: string, apiMessagesContext?: string): Observable<GeneralContractor> {
    const options = this.buildContextOptions(apiMessagesContext);
    return this.httpClient.post<GeneralContractor>(
      `${this.dataAccessConfig.corsaApiUrl}/generalcontractor`,
      { name },
      options
    );
  }

  private buildContextOptions(apiMessagesContext?: string): { context?: ReturnType<typeof withApiMessagesContext> } {
    return !!apiMessagesContext ? { context: withApiMessagesContext(apiMessagesContext) } : {};
  }
}

