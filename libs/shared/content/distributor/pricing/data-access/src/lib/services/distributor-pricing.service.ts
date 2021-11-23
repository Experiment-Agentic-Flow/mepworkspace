import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DistributorPricingDataAccessConfig } from '../config/distributor-pricing-data-access.config';
import {
  PricingItem,
  PublishItemsForDistributorPricingResponse,
} from '@hcworkspace/shared/content/distributor/pricing/model';
import { Observable } from 'rxjs';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

@Injectable({
  providedIn: 'root',
})
export class DistributorPricingService {
  private headers = { headers: { 'No-Toast-On-Error': 'true' } };
  private distributorManagementURI: string;

  constructor(
    @Inject(DistributorPricingDataAccessConfig) private env: DistributorPricingDataAccessConfig,
    private httpClient: HttpClient
  ) {}

  publishItemsForDistributorPricing(
    applicationId: string,
    aggregateId: string,
    pricingItems: PricingItem[]
  ): Observable<PublishItemsForDistributorPricingResponse> {
    return this.httpClient.post<PublishItemsForDistributorPricingResponse>(
      `${this.env.distributorPricingURI}/publishitems`,
      { applicationId, aggregateId, pricingItems },
      this.headers
    );
  }

  submitPriceSearchRequest(correlationId: string, distributors: Distributor[]) {
    const body = {      
      ...distributors,
    };
    return this.httpClient.post<Distributor[]>(this.distributorManagementURI + '/publishDistributors', body, this.headers);
  }
}
