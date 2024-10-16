import { HttpClient } from '@angular/common/http';
import { ConfigResponse } from '@hcworkspace/hcui/shared/reports/model';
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
      this.reportsManagerServiceURI + `/quotationreport/quotationEmbedConfig`,
      this.requestOptions
    );
  }

  createReport(estimateId: string, userEstimateId: string, estimateName: string): Observable<string> {
    const requestData = {
      estimateId: estimateId,
      userEstimateId: userEstimateId,
      estimateName: estimateName,
    };

    return this.httpClient.post<string>(
      this.reportsManagerServiceURI + `/quotationreport/create-quotation`,
      requestData,
      this.requestOptions
    );
  }
}
