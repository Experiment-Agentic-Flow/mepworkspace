import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';

@Injectable({
  providedIn: 'root',
})
export class PricingUpdateService {
  constructor(
    @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemBaseURI,
    private httpClient: HttpClient
  ) {}

  applyPricingUpdates(pricingRequestId: string, estimateId: string, overwriteEstimatePrices: boolean) {
    return this.httpClient.post<any>(
      `${this.estimateLineItemBaseURI}/v1/${estimateId}/components/sync-prices?groupId=${pricingRequestId}&overwriteEstimatePrices=${overwriteEstimatePrices}`,
      {}
    );
  }
}
