import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { Store } from '@ngrx/store';
import { createStore, Options } from 'devextreme-aspnet-data-nojquery';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { SummaryGridLoadSuccess } from '../+state/summary.actions';
import { SummaryPartialState } from '../+state/summary.reducer';
import { SummaryDataAccessConfig } from '../config/summary.config';
import { EstimateLineItemPriceUpdate } from '../models/estimate-line-item-price-update.model';
import { QuoteCreateRequestModel } from '../models/quote-create-request.model';
import { SummaryNotification } from '../models/summary-notification-model';
import { SummaryRequestOptions } from '../models/summary-request-options';
import { OriginalItemDetails } from '../models/original-item-details.model';

@Injectable({
  providedIn: 'root',
})
export class EstimateLineItemSummaryService {
  private rollUpKeys = ['itemId', 'sizeString', 'replacedId'];

  constructor(
    private httpClient: HttpClient,
    private summaryConfig: SummaryDataAccessConfig,
    private logsFacade: LogsFacade,
    private store: Store<SummaryPartialState>
  ) {}

  getDataSourceConfiguration(requestOptions: SummaryRequestOptions): { store: CustomStore; dataSource: DataSource } {
    if (!requestOptions.authorizationToken) throw new Error('invalid options: authorization token not provided');
    if (!requestOptions.estimateId) throw new Error('invalid options: estimate id not provided');

    const options: Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => this.onBeforeSend(method, options, requestOptions),
      loadUrl: `${this.summaryConfig.estimateLineItemURI}/summary/${requestOptions.estimateId}`,
      updateUrl: `${this.summaryConfig.estimateLineItemURIV2}/estimatelineitem/records`,
      errorHandler: (error) => this.onErrorHandler(error),
    };

    const store = createStore(options);
    const dataSource = new DataSource({
      store: store,
      reshapeOnPush: true,
      onChanged: () => this.store.dispatch(new SummaryGridLoadSuccess()),
      filter: ['estimateId', '=', requestOptions.estimateId],
    });
    return { store, dataSource };
  }

  getNotifications(estimateId: string): Observable<SummaryNotification> {
    return this.httpClient.get<SummaryNotification>(
      this.summaryConfig.estimateLineItemURI + '/summary/records/notifications?estimateID=' + estimateId
    );
  }

  getOriginalItemDetails(replacedId: string): Observable<OriginalItemDetails> {
    return this.httpClient.get<OriginalItemDetails>(
      `${this.summaryConfig.estimateLineItemURI}/ReplacedItemDetail/${replacedId}`
    );
  }

  quoteExists(estimateId: string, quoteName: string): Observable<boolean> {
    return this.httpClient
      .get<boolean>(
        this.summaryConfig.estimateLineItemURI +
          '/quote/records/quoteExists?estimateID=' +
          estimateId +
          '&quoteName=' +
          encodeURIComponent(quoteName)
      )
      .pipe(map((quoteExists) => quoteExists));
  }

  createAndSendQuote(quoteCreateRequest: QuoteCreateRequestModel): Observable<string> {
    return this.httpClient.post<string>(this.summaryConfig.estimateLineItemURI + '/quote/records', quoteCreateRequest);
  }

  getEstimateLineItemsForPriceUpdate(
    estimateId: string,
    catalogs: string[]
  ): Observable<EstimateLineItemPriceUpdate[]> {
    return this.httpClient.get<EstimateLineItemPriceUpdate[]>(
      `${this.summaryConfig.estimateLineItemURI}/summary/priceupdate?estimateID=${estimateId}&catalogs=${JSON.stringify(
        catalogs
      )}`
    );
  }

  applyEstimateLineItemsForPriceUpdate(
    estimateId: string,
    updates: EstimateLineItemPriceUpdate[]
  ): Observable<boolean> {
    return this.httpClient.post<boolean>(
      `${this.summaryConfig.estimateLineItemURI}/summary/priceupdate/${estimateId}`,
      updates
    );
  }

  private onBeforeSend(method: any, options: any, requestOptions: SummaryRequestOptions): any {
    options.headers = {
      Authorization: `Bearer ${requestOptions.authorizationToken}`,
    };

    if (method === 'load') {
      options.url = `${options.url}?rollUpKeys=${JSON.stringify([
        ...this.rollUpKeys,
        ...(requestOptions.groupKeys || []),
      ])}`;
    }

    return options;
  }

  private onErrorHandler(error: Error) {
    this.logsFacade.saveLog(`There was an issue with the request: ${error.message}`, 'error');
  }

  getSummary(estimateId: string) {
    return this.httpClient.get<any>(
      this.summaryConfig.estimateLineItemURI +
        '/summary/' +
        estimateId +
        `?rollUpKeys=${JSON.stringify([...this.rollUpKeys])}`
    );
  }
}
