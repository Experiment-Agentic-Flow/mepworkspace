import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { LogsFacade } from '@hcworkspace/logger';
import { createStore, Options } from 'devextreme-aspnet-data-nojquery';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';
import { Observable, of } from 'rxjs';
import { catchError, mapTo } from 'rxjs/operators';
import { SummaryDataAccessConfig } from '../config/summary.config';
import { QuoteCreateRequestModel } from '../models/quote-create-request.model';
import { QuoteGetModel } from '../models/quote-get.model';
import { SummaryNotification } from '../models/summary-notification-model';

@Injectable({
  providedIn: 'root',
})
export class EstimateLineItemSummaryService {
  private rollUpKeys = ['itemId', 'sizeString'];
  private groupKeys = [];

  constructor(
    private httpClient: HttpClient,
    private summaryConfig: SummaryDataAccessConfig,
    private logsFacade: LogsFacade
  ) { }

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
      filter: [['estimateId', '=', estimateId]],
    });

    return { store, dataSource };
  }

  getNotifications(estimateId: string): Observable<SummaryNotification> {
    return this.httpClient.get<SummaryNotification>(
      this.summaryConfig.estimateLineItemURI + '/estimatelineitem/records/summary/notifications?estimateID=' + estimateId,
      { headers: { 'No-Toast-On-Error': 'true' } }
    );
  }

  isQuoteNameUnique(estimateId: string, quoteName: string): Observable<boolean> {
    return this.httpClient.get<QuoteGetModel>(
      this.summaryConfig.estimateLineItemURI + '/quote/records?estimateID=' + estimateId +
      '&quoteName=' + encodeURIComponent(quoteName),
      { headers: { 'No-Toast-On-Error': 'true' } }
    ).pipe(
      mapTo(false),
      catchError(() => of(true))
    );
  }

  createAndSendQuote(quoteCreateRequest: QuoteCreateRequestModel): Observable<string> {
    return this.httpClient.post<string>(
      this.summaryConfig.estimateLineItemURI + '/quote/records', quoteCreateRequest,
      { headers: { 'No-Toast-On-Error': 'true' } }
    );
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

  setGroupKeys(groupKeys: string[]) {
    this.groupKeys = groupKeys;
  }

  private onErrorHandler(error: Error) {
    this.logsFacade.saveLog(`There was an issue with the request: ${error.message}`, 'error');
  }
}
