import { HttpClient } from '@angular/common/http';
import { ConfigResponse, EmbedToken } from '@hcworkspace/hcui/shared/reports/model';
import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { REPORTS_MANAGER_SERVICE_BASE_URI } from '@hcworkspace/hcui/shared/reports/tokens';

@Injectable({ providedIn: 'root' })
export class ReportsService {
  private requestOptions = { headers: {} };
  readonly defaultApplicationId = 'mep';

  constructor(
    @Inject(REPORTS_MANAGER_SERVICE_BASE_URI) private reportsManagerServiceURI,
    private httpClient: HttpClient
  ) {
    this.requestOptions = { headers: { 'X-Application': this.defaultApplicationId } };
  }

  getQuotationEmbedConfig(): Observable<ConfigResponse> {
    return this.httpClient.get<ConfigResponse>(
      this.reportsManagerServiceURI + `/reports/quotationEmbedConfig`,
      this.requestOptions
    );
  }

  createReport(estimateId: string, userEstimateId: string, estimateName: string): Observable<string> {
    return this.httpClient.get<string>(
      this.reportsManagerServiceURI +
        `/reports/create-quotation/?estimateId=${estimateId}&userEstimateId=${userEstimateId}&estimateName=${estimateName}`,
      this.requestOptions
    );
  }

  refreshToken(reportId: string): Observable<EmbedToken> {
    return this.httpClient.get<EmbedToken>(this.reportsManagerServiceURI + `reports/refreshToken/${reportId}`);
  }
}
