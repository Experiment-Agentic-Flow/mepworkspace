import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DistributorPricingDataAccessConfig } from '../config/distributor-pricing-data-access.config';
import { PricingItem } from '@hcworkspace/shared/content/distributor/pricing/model';

@Injectable({
  providedIn: 'root',
})
export class PricingServerlessService {
  private headers = { headers: { 'No-Toast-On-Error': 'true' } };

  constructor(@Inject(DistributorPricingDataAccessConfig) private env: DistributorPricingDataAccessConfig, private httpClient: HttpClient) {}

  publishItemsForDistributorPricing(pricingItems: PricingItem[]) {
    return this.httpClient.post<boolean>(`${this.env.publishItemsDistributorPricingURI}`, pricingItems, this.headers);
  }
}
