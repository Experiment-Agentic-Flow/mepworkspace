import { HttpClient } from '@angular/common/http';
import { ConfigResponse, EmbedToken } from '@hcworkspace/hcui/shared/reports/model';
import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ESTIMATE_DATA_BASE_URI } from '@hcworkspace/shared/estimating/estimates/tokens';

@Injectable({ providedIn: 'root' })
export class ReportsService {
  private requestOptions = { headers: {} };
  readonly defaultApplicationId = 'mep';

  constructor(
    @Inject(ESTIMATE_DATA_BASE_URI) private estimateDataURI,
    private httpClient: HttpClient
  ) {
    this.requestOptions = { headers: { 'X-Application': this.defaultApplicationId } };
  }

  getQuotationEmbedConfig(): Observable<ConfigResponse> {
    return this.httpClient.get<ConfigResponse>( //this.estimateDataURI +
      `https://localhost:44305/reports/quotationEmbedConfig`,
      this.requestOptions
    );
  }

  refreshToken(reportId: string): Observable<EmbedToken> {
    return this.httpClient.get<EmbedToken>(
      `https://localhost:44305/reports/refreshToken/${reportId}`,
      this.requestOptions
    );
  }
}
