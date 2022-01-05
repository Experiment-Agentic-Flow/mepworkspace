import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DistributorPricingDataAccessConfig } from '../config/distributor-pricing-data-access.config';
import {
  PricingItem,
  PricingResultsRequestOptions,
  PublishItemsForDistributorPricingResponse,
} from '@hcworkspace/shared/content/distributor/pricing/model';
import { Observable } from 'rxjs';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';
import DataSource from 'devextreme/data/data_source';
import { createStore, Options } from 'devextreme-aspnet-data-nojquery';
import { LogsFacade } from '@hcworkspace/logger';

@Injectable({
  providedIn: 'root',
})
export class DistributorPricingService {
  private headers = { headers: { 'No-Toast-On-Error': 'true' } };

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
      { applicationId, aggregateId, pricingItems },
      this.headers
    );
  }

  publishDistributors(correlationId: string, distributors: Distributor[]): Observable<boolean> {
    const body = {
      correlationId,
      distributors,
    };
    return this.httpClient.post<boolean>(`${this.env.distributorPricingURI}/publishDistributors`, body, this.headers);
  }

  notifyDistributorPricingStatus(correlationId: string): Observable<void> {
    return this.httpClient.post<void>(
      `${this.env.distributorPricingURI}/notifyStatus/${correlationId}`,
      null,
      this.headers
    );
  }

  getPricingResultsDataSource(requestOptions: PricingResultsRequestOptions): DataSource {
    if (!requestOptions.authorizationToken) throw new Error('invalid options: authorization token not provided');
    if (!requestOptions.correlationId) throw new Error('invalid options: correlation id not provided');

    const options: Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => this.onBeforeSend(method, options, requestOptions),
      loadUrl: `${this.env.distributorPricingURI}/GetPricingResults/${requestOptions.correlationId}`,
      errorHandler: (error) => this.onErrorHandler(error),
    };

    const store = createStore(options);
    const dataSource = new DataSource({
      store: store,
      reshapeOnPush: true,
    });

    return dataSource;
  }

  acceptDistributorPrice(id: string, distributorId: string): Observable<boolean> {
    const body = { id, distributorId };
    return this.httpClient.post<boolean>(
      this.env.distributorPricingURI + '/AcceptDistributorPrice',
      body,
      this.headers
    );
  }

  clearAcceptedDistributorPrice(id: string): Observable<boolean> {
    const body = { id };
    return this.httpClient.post<boolean>(
      this.env.distributorPricingURI + '/ClearAcceptedDistributorPrice',
      body,
      this.headers
    );
  }

  applyPricingSelections(correlationId: string) {
    const body = { correlationId };
    return this.httpClient.post<boolean>(this.env.distributorPricingURI + '/ApplySelections', body, this.headers);
  }

  selectLowestPrice(correlationId: string): Observable<number> {
    const body = { correlationId };
    return this.httpClient.post<number>(this.env.distributorPricingURI + '/SelectLowestPrice', body, this.headers);
  }

  getPriceAvailableItemsCount(correlationId: string): Observable<number> {
    return this.httpClient.get<number>(
      `${this.env.distributorPricingURI}/GetPriceAvailableItemsCount/${correlationId}`,
      this.headers
    );
  }

  private onBeforeSend(method: any, options: any, requestOptions: PricingResultsRequestOptions): any {
    options.headers = {
      Authorization: `Bearer ${requestOptions.authorizationToken}`,
    };

    return options;
  }

  private onErrorHandler(error: Error) {
    this.logsFacade.saveLog(`There was an issue with the request: ${error.message}`, 'error');
  }
}
