import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

@Injectable()
export class ReportService {
  constructor(private httpClient: HttpClient) {}

  /**
   * @returns embed configuration
   */
  getEmbedConfig(endpoint: string): Observable<ConfigResponse> {
    return this.httpClient.get<ConfigResponse>(endpoint);
  }

  getQuotationEmbedConfig(reportName: string): Observable<ConfigResponse> {
    return of({
      Id: 'a3d45870-7df3-45f8-8e18-1c93f9773c27',
      EmbedUrl:
        'https://app.powerbi.com/rdlEmbed?reportId=a3d45870-7df3-45f8-8e18-1c93f9773c27&config=eyJjbHVzdGVyVXJsIjoiaHR0cHM6Ly9XQUJJLVVTLUVBU1QyLUItUFJJTUFSWS1yZWRpcmVjdC5hbmFseXNpcy53aW5kb3dzLm5ldCIsImVtYmVkRmVhdHVyZXMiOnsidXNhZ2VNZXRyaWNzVk5leHQiOnRydWV9fQ%3d%3d',         
      EmbedToken: {
        Token:                  
        'H4sI...',
      },
    });
  }
}

export interface ConfigResponse {
  Id: string;
  EmbedUrl: string;
  EmbedToken: {
    Token: string;
  };
}
