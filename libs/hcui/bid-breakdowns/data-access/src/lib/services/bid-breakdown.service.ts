import { Injectable, inject } from '@angular/core';
import { BidBreakdown, BidBreakdownDefinition, CalculationStatus } from '@hcworkspace/hcui/bid-breakdowns/model';
import { Observable } from 'rxjs';
import { CLOSEOUT_CONFIG_BASE_URI } from '@hcworkspace/hcui/closeout/tokens';
import { HttpClient } from '@angular/common/http';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Injectable({
  providedIn: 'root',
})
export class BidBreakdownService {
  private readonly closeoutBaseUri = inject<string>(CLOSEOUT_CONFIG_BASE_URI);
  private readonly httpClient = inject(HttpClient);
  private readonly estimatesApi = inject(EstimatesApi);

  getBidBreakdownDefinitions(): Observable<BidBreakdownDefinition[]> {
    return this.httpClient.get<BidBreakdownDefinition[]>(
      `${this.closeoutBaseUri}/bidbreakdowndefinition/${this.estimatesApi.selectedEstimateId()}`
    );
  }

  getBidBreakdowns(bidBreakdownDefinitionId: string): Observable<BidBreakdown[]> {
    return this.httpClient.get<BidBreakdown[]>(
      `${this.closeoutBaseUri}/bidbreakdown?estimateId=${this.estimatesApi.selectedEstimateId()}&bidBreakdownDefinitionId=${bidBreakdownDefinitionId}`
    );
  }

  forceCalculation(): Observable<BidBreakdown[]> {

    return this.httpClient.post<any>(`${this.closeoutBaseUri}/bidbreakdown/force-calculation`, {
      estimateId: this.estimatesApi.selectedEstimateId(),
    });
  }

  getCalculationStatus(): Observable<CalculationStatus> {
    return this.httpClient.get<CalculationStatus>(`${this.closeoutBaseUri}/bidbreakdown/calculation-status?estimateId=${this.estimatesApi.selectedEstimateId()}`
    );
  }
}
