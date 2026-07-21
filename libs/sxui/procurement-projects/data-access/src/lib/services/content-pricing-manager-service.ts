import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { PRICING_MANAGER_BASE_URI } from '@hcworkspace/shared/content/distributor/pricing/tokens';
import { RefreshItemPricesRequest, RefreshItemResponse } from '@hcworkspace/sxui/procurement-projects/model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ContentPricingManagerService {
  constructor(
    private httpClient: HttpClient,
    @Inject(PRICING_MANAGER_BASE_URI) private pricingManagerBaseURI: string
  ) {}

  refreshPrices(refreshPricesRequest: RefreshItemPricesRequest): Observable<RefreshItemResponse> {
    const url = `${this.pricingManagerBaseURI}/v2/DistributorPricing/RefreshItemPrices`;
    return this.httpClient.post<RefreshItemResponse>(url, refreshPricesRequest);
  }
}
