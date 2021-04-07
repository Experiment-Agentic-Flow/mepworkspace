import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { LogsFacade } from '@hcworkspace/logger';
import { createStore, Options } from 'devextreme-aspnet-data-nojquery';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';
import { combineLatest, Observable, of } from 'rxjs';
import { catchError, map, mapTo, take } from 'rxjs/operators';
import { SummaryFacade } from '../+state/summary.facade';
import { SummaryDataAccessConfig } from '../config/summary.config';
import { EstimateLineItemPriceUpdate } from '../models/estimate-line-item-price-update.model';
import { QuoteCreateRequestModel } from '../models/quote-create-request.model';
import { QuoteGetModel } from '../models/quote-get.model';
import { SummaryNotification } from '../models/summary-notification-model';
import { SummaryRequestOptions } from '../models/summary-request-options';

@Injectable({
  providedIn: 'root',
})
export class EstimateLineItemSummaryService {
  private gridDataSourceConfig: { store: CustomStore; dataSource: DataSource };
  private estimateFilter = [];
  private requestOptions: SummaryRequestOptions;

  constructor(
    private httpClient: HttpClient,
    private summaryConfig: SummaryDataAccessConfig,
    private logsFacade: LogsFacade,
    private summaryFacade: SummaryFacade
  ) {}

  getDataSourceConfiguration(requestOptions: SummaryRequestOptions): { store: CustomStore; dataSource: DataSource } {
    if (!requestOptions.authorizationToken) throw new Error('invalid options: authorization token was not provided');
    if (!requestOptions.estimateId) throw new Error('invalid options: estimate id was not provided');
    if (!(requestOptions.rollUpKeys?.length > 0)) throw new Error('invalid options: rollup keys was not provided');

    this.requestOptions = requestOptions;

    const options: Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) =>
        this.onBeforeSend(method, options, requestOptions.authorizationToken),
      loadUrl: `${this.summaryConfig.estimateLineItemURI}/estimatelineitem/records/summary/${requestOptions.estimateId}`,
      updateUrl: `${this.summaryConfig.estimateLineItemURI}/estimatelineitem/records`,
      errorHandler: (error) => this.onErrorHandler(error),
    };

    const store = createStore(options);

    this.estimateFilter = [['estimateId', '=', requestOptions.estimateId]];
    const dataSource = new DataSource({
      store: store,
      reshapeOnPush: true,
      filter: [...this.estimateFilter],
    });

    this.gridDataSourceConfig = { store, dataSource };
    return this.gridDataSourceConfig;
  }

  applySummaryItemsFilter() {
    combineLatest([
      this.summaryFacade.arePricingUpdateItemsFiltered$,
      this.summaryFacade.areMissingPriceItemsFiltered$,
      this.summaryFacade.areMissingLaborItemsFiltered$,
      this.summaryFacade.priceUpdateEstimateLineItems$,
    ])
      .pipe(
        take(1),
        map(
          ([
            arePricingUpdateItemsFiltered,
            areMissingPriceItemsFiltered,
            areMissingLaborItemsFiltered,
            priceUpdateEstimateLineItems,
          ]) => {
            const filter = [...this.estimateFilter];

            if (arePricingUpdateItemsFiltered) {
              filter.push('and');
              const itemsFilter = [];
              priceUpdateEstimateLineItems.forEach((item, i) => {
                if (i > 0) {
                  itemsFilter.push('or');
                }
                itemsFilter.push(['itemId', '=', item.itemId]);
              });
              filter.push(itemsFilter);
            }

            if (areMissingPriceItemsFiltered) {
              filter.push('and');
              filter.push(['netPrice', '=', 0]);
            }

            if (areMissingLaborItemsFiltered) {
              filter.push('and');
              filter.push(['labor', '=', 0]);
            }

            return filter;
          }
        )
      )
      .subscribe((filter) => {
        this.gridDataSourceConfig.dataSource.filter(filter);
        this.reloadGridData();
      });
  }

  reloadGridData() {
    this.gridDataSourceConfig?.dataSource.reload();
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

  private onBeforeSend(method: any, options: any, accessToken: string): any {
    options.headers = {
      Authorization: accessToken,
    };

    if (method === 'load') {
      options.url = `${options.url}?rollUpKeys=${JSON.stringify([...this.requestOptions.rollUpKeys])}`;
    }

    return options;
  }

  private onErrorHandler(error: Error) {
    this.logsFacade.saveLog(`There was an issue with the request: ${error.message}`, 'error');
  }

  getSummary(estimateId: string, rollUpKeys: string[]) {
    return this.httpClient.get<any>(
      this.summaryConfig.estimateLineItemURI +
        '/estimatelineitem/records/summary/' +
        estimateId +
        `?rollUpKeys=${JSON.stringify([...rollUpKeys])}`
    );
  }
}
