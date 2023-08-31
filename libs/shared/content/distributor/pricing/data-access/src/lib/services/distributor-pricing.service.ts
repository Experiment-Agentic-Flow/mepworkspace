import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DistributorPricingDataAccessConfig } from '../config/distributor-pricing-data-access.config';
import {
  PricingItem,
  PricingResult,
  PricingResultsRequestOptions,
  PublishItemsForDistributorPricingResponse,
  SelectedPriceItemsCountDetails,
} from '@hcworkspace/shared/content/distributor/pricing/model';
import { Observable } from 'rxjs';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';
import DataSource from 'devextreme/data/data_source';
import { createStore, Options } from 'devextreme-aspnet-data-nojquery';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';

@Injectable({
  providedIn: 'root',
})
export class DistributorPricingService {
  constructor(
    @Inject(DistributorPricingDataAccessConfig) private env: DistributorPricingDataAccessConfig,
    private httpClient: HttpClient,
    private logsFacade: LogsFacade
  ) {}

  publishItemsForDistributorPricing(
    applicationId: string,
    aggregateId: string,
    pricingItems: PricingItem[]
  ): Observable<PublishItemsForDistributorPricingResponse> {
    return this.httpClient.post<PublishItemsForDistributorPricingResponse>(
      `${this.env.distributorPricingURI}/publishItems`,
      { applicationId, aggregateId, pricingItems }
    );
  }

  publishDistributors(pricingRequestId: string, distributors: Distributor[], acceptMockAlternates = false): Observable<boolean> {
    const body = {
      pricingRequestId,
      distributors,
      acceptMockAlternates
    };
    return this.httpClient.post<boolean>(`${this.env.distributorPricingURI}/publishDistributors`, body);
  }

  notifyDistributorPricingStatus(pricingRequestId: string): Observable<void> {
    return this.httpClient.post<void>(`${this.env.distributorPricingURI}/notifyStatus/${pricingRequestId}`, null);
  }

  getPricingResults(requestOptions: PricingResultsRequestOptions): Observable<PricingResult[]> {
    if (!requestOptions.authorizationToken) throw new Error('invalid options: authorization token not provided');
    if (!requestOptions.pricingRequestId) throw new Error('invalid options: correlation id not provided');

    return this.httpClient.get<PricingResult[]>(`${this.env.distributorPricingURI}/GetPricingResults/${requestOptions.pricingRequestId}`);
  }

  acceptDistributorPrice(id: string, distributorId: string): Observable<boolean> {
    const body = { id, distributorId };
    return this.httpClient.post<boolean>(this.env.distributorPricingURI + '/AcceptDistributorPrice', body);
  }

  clearAcceptedDistributorPrice(id: string): Observable<boolean> {
    const body = { id };
    return this.httpClient.post<boolean>(this.env.distributorPricingURI + '/ClearAcceptedDistributorPrice', body);
  }

  applyPricingSelections(pricingRequestId: string) {
    const body = { pricingRequestId };
    return this.httpClient.post<boolean>(this.env.distributorPricingURI + '/ApplySelections', body);
  }

  selectLowestPrice(pricingRequestId: string): Observable<number> {
    const body = { pricingRequestId };
    return this.httpClient.post<number>(this.env.distributorPricingURI + '/SelectLowestPrice', body);
  }

  getSelectedPriceItemsCount(pricingRequestId: string): Observable<SelectedPriceItemsCountDetails> {
    return this.httpClient.get<SelectedPriceItemsCountDetails>(
      `${this.env.distributorPricingURI}/GetSelectedPriceItemsCount/${pricingRequestId}`
    );
  }
}
