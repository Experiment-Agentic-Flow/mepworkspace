import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { LogsFacade } from '@hcworkspace/logger';
import { createStore, Options } from 'devextreme-aspnet-data-nojquery';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';
import { Observable, of } from 'rxjs';
import { catchError, mapTo } from 'rxjs/operators';
import { SummaryDataAccessConfig } from '../config/summary.config';
import { EstimateLineItemPriceUpdate } from '../models/estimate-line-item-price-update.model';
import { QuoteCreateRequestModel } from '../models/quote-create-request.model';
import { QuoteGetModel } from '../models/quote-get.model';
import { SummaryNotification } from '../models/summary-notification-model';

@Injectable({
  providedIn: 'root',
})
export class EstimateLineItemSummaryService {
  private rollUpKeys = ['itemId', 'sizeString'];
  private groupKeys = [];
  private gridDataSourceConfig: { store: CustomStore; dataSource: DataSource };
  
  constructor(
    private httpClient: HttpClient,
    private summaryConfig: SummaryDataAccessConfig,
    private logsFacade: LogsFacade
  ) {}

  getDataSourceConfiguration(estimateId: string, accessToken: string): { store: CustomStore; dataSource: DataSource } {
    const options: Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => this.onBeforeSend(method, options, accessToken),
      loadUrl: `${this.summaryConfig.estimateLineItemURI}/estimatelineitem/records/summary/${estimateId}`,
      updateUrl: `${this.summaryConfig.estimateLineItemURI}/estimatelineitem/records`,
      errorHandler: (error) => this.onErrorHandler(error),
    };

    const store = createStore(options);

    const dataSource = new DataSource({
      store: store,
      reshapeOnPush: true,
      // filter: [['estimateId', '=', estimateId]],
      filter: this.buildFilter(estimateId),
    });

    this.gridDataSourceConfig = { store, dataSource };
    return this.gridDataSourceConfig;
  }

  reloadGridData() {
    this.gridDataSourceConfig?.dataSource.reload();
  }

  private buildFilter(estimateId: string) {
    const filter = [
      ['estimateId', '=', estimateId],

      // 'and',
      // ['netPrice', '=', 0],

      // 'and',
      // ['labor', '=', 0],

      // 'and',
      // [
      //   ['itemId', '=', '405395815'],
      //   'or',
      //   ['itemId', '=', '398985015'],
      // ]
    ];
    return filter;
  }

  getNotifications(estimateId: string): Observable<SummaryNotification> {
    return this.httpClient.get<SummaryNotification>(
      this.summaryConfig.estimateLineItemURI +
        '/estimatelineitem/records/summary/notifications?estimateID=' +
        estimateId,
      { headers: { 'No-Toast-On-Error': 'true' } }
    );
  }

  isQuoteNameUnique(estimateId: string, quoteName: string): Observable<boolean> {
    return this.httpClient
      .get<QuoteGetModel>(
        this.summaryConfig.estimateLineItemURI +
          '/quote/records?estimateID=' +
          estimateId +
          '&quoteName=' +
          encodeURIComponent(quoteName),
        { headers: { 'No-Toast-On-Error': 'true' } }
      )
      .pipe(
        mapTo(false),
        catchError(() => of(true))
      );
  }

  createAndSendQuote(quoteCreateRequest: QuoteCreateRequestModel): Observable<string> {
    return this.httpClient.post<string>(this.summaryConfig.estimateLineItemURI + '/quote/records', quoteCreateRequest, {
      headers: { 'No-Toast-On-Error': 'true' },
    });
  }

  getEstimateLineItemsForPriceUpdate(
    estimateId: string,
    catalogs: string[]
  ): Observable<EstimateLineItemPriceUpdate[]> {
    return this.httpClient.get<EstimateLineItemPriceUpdate[]>(
      `${
        this.summaryConfig.estimateLineItemURI
      }/estimatelineitem/records/priceupdate?estimateID=${estimateId}&catalogs=${JSON.stringify(catalogs)}`,
      { headers: { 'No-Toast-On-Error': 'true' } }
    );
  }

  applyEstimateLineItemsForPriceUpdate(
    estimateId: string,
    updates: EstimateLineItemPriceUpdate[]
  ): Observable<boolean> {
    return this.httpClient.post<boolean>(
      `${this.summaryConfig.estimateLineItemURI}/estimatelineitem/records/priceupdate/${estimateId}`,
      updates,
      { headers: { 'No-Toast-On-Error': 'true' } }
    );
  }

  setGroupKeys(groupKeys: string[]) {
    this.groupKeys = groupKeys;
  }

  private onBeforeSend(method: any, options: any, accessToken: string): any {
    options.headers = {
      Authorization: accessToken,
    };

    if (method === 'load') {
      options.url = `${options.url}?rollUpKeys=${JSON.stringify([...this.rollUpKeys, ...this.groupKeys])}`;
    }

    return options;
  }

  private onErrorHandler(error: Error) {
    this.logsFacade.saveLog(`There was an issue with the request: ${error.message}`, 'error');
  }
}
