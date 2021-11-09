import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DistributorPricingDataAccessConfig } from '../config/distributor-pricing-data-access.config';
import { PricingItem, PublishItemsForDistributorPricingResponse } from '@hcworkspace/shared/content/distributor/pricing/model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class DistributorPricingService {
  private headers = { headers: { 'No-Toast-On-Error': 'true' } };

  constructor(
    @Inject(DistributorPricingDataAccessConfig) private env: DistributorPricingDataAccessConfig,
    private httpClient: HttpClient
  ) {}

  publishItemsForDistributorPricing(pricingItems: PricingItem[]): Observable<PublishItemsForDistributorPricingResponse> {
    return this.httpClient.post<PublishItemsForDistributorPricingResponse>(`${this.env.distributorPricingURI}/publishitems`, pricingItems, this.headers);
  }
}
