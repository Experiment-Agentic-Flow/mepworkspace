import { HttpClient } from '@angular/common/http';
import { ConfigResponse } from '@hcworkspace/hcui/shared/reports/model';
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
    return this.httpClient.get<ConfigResponse>(
      this.estimateDataURI + `/reports/quotationEmbedConfig`,
      this.requestOptions
    );
  }
}
