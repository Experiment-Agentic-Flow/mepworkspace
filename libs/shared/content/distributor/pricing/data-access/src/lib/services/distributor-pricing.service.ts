import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { PRICING_MANAGER_BASE_URI } from '@hcworkspace/shared/content/distributor/pricing/tokens';
import {
  AcceptDistributorPriceRequest,
  PricingItem,
  PricingResultsRequestOptions,
  PublishItemsForDistributorPricingResponse,
  SelectedPriceItemsCountDetails,
} from '@hcworkspace/shared/content/distributor/pricing/model';
import { Observable } from 'rxjs';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';
import DataSource from 'devextreme/data/data_source';
import { createStore, Options } from 'devextreme-aspnet-data-nojquery';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Injectable({
  providedIn: 'root',
})
export class DistributorPricingService {
  constructor(
    @Inject(PRICING_MANAGER_BASE_URI) private pricingManagerBaseURI: string,
    private httpClient: HttpClient,
    private mepToastService: MepToastService
  ) {}

  publishItemsForDistributorPricing(
    applicationId: string,
    aggregateId: string,
    pricingItems: PricingItem[]
  ): Observable<PublishItemsForDistributorPricingResponse> {
    return this.httpClient.post<PublishItemsForDistributorPricingResponse>(
      `${this.pricingManagerBaseURI}/v1/distributorpricing/publishItems`,
      { applicationId, aggregateId, pricingItems }
    );
  }

  publishDistributors(
    pricingRequestId: string,
    distributors: Distributor[],
    includeAlternates = false
  ): Observable<boolean> {
    const body = {
      pricingRequestId,
      distributors,
      includeAlternates,
    };
    return this.httpClient.post<boolean>(
      `${this.pricingManagerBaseURI}/v1/distributorpricing/publishDistributors`,
      body
    );
  }

  notifyDistributorPricingStatus(pricingRequestId: string): Observable<void> {
    return this.httpClient.post<void>(
      `${this.pricingManagerBaseURI}/v1/distributorpricing/notifyStatus/${pricingRequestId}`,
      null
    );
  }

  getPricingResultsDataSource(requestOptions: PricingResultsRequestOptions): DataSource {
    if (!requestOptions.authorizationToken) throw new Error('invalid options: authorization token not provided');
    if (!requestOptions.pricingRequestId) throw new Error('invalid options: correlation id not provided');

    const options: Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => this.onBeforeSend(method, options, requestOptions),
      loadUrl: `${this.pricingManagerBaseURI}/v1/distributorpricing/GetPricingResults/${requestOptions.pricingRequestId}`,
      errorHandler: (error) => this.onErrorHandler(error),
    };

    const store = createStore(options);
    const dataSource = new DataSource({
      store: store,
      reshapeOnPush: true,
    });

    return dataSource;
  }

  acceptDistributorPrice(request: AcceptDistributorPriceRequest): Observable<boolean> {
    return this.httpClient.post<boolean>(
      this.pricingManagerBaseURI + '/v1/distributorpricing/AcceptDistributorPrice',
      request
    );
  }

  clearAcceptedDistributorPrice(id: string, isAlternate: boolean): Observable<boolean> {
    const body = { id, isAlternate };
    return this.httpClient.post<boolean>(
      this.pricingManagerBaseURI + '/v1/distributorpricing/ClearAcceptedDistributorPrice',
      body
    );
  }

  applyPricingSelections(pricingRequestId: string) {
    const body = { pricingRequestId };
    return this.httpClient.post<boolean>(this.pricingManagerBaseURI + '/v1/distributorpricing/ApplySelections', body);
  }

  selectLowestPrice(pricingRequestId: string): Observable<number> {
    const body = { pricingRequestId };
    return this.httpClient.post<number>(this.pricingManagerBaseURI + '/v1/distributorpricing/SelectLowestPrice', body);
  }

  getSelectedPriceItemsCount(pricingRequestId: string): Observable<SelectedPriceItemsCountDetails> {
    return this.httpClient.get<SelectedPriceItemsCountDetails>(
      `${this.pricingManagerBaseURI}/v1/distributorpricing/GetSelectedPriceItemsCount/${pricingRequestId}`
    );
  }

  private onBeforeSend(method: any, options: any, requestOptions: PricingResultsRequestOptions): any {
    options.headers = {
      Authorization: `Bearer ${requestOptions.authorizationToken}`,
    };

    return options;
  }

  private onErrorHandler(error: Error) {
    this.mepToastService.error('Something went wrong. Please try again later.');
  }
}
