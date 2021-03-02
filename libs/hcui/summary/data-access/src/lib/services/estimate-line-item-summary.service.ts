import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { LogsFacade } from '@hcworkspace/logger';
import { createStore, Options } from 'devextreme-aspnet-data-nojquery';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';
import { Observable } from 'rxjs';
import { SummaryDataAccessConfig } from '../config/summary.config';
import { EstimateLineItemPriceUpdate } from '../models/estimate-line-item-price-update.model';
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
  ) {}

  getDataSourceConfiguration(estimateId: string, accessToken: string): { store: CustomStore; dataSource: DataSource } {
    let options: Options = {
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

  setGroupKeys(groupKeys: string[]) {
    this.groupKeys = groupKeys;
  }

  getEstimateLineItemsForPriceUpdate(
    estimateId: string,
    catalogs: string[]
  ): Observable<EstimateLineItemPriceUpdate[]> {
    return this.httpClient.get<EstimateLineItemPriceUpdate[]>(
      `${
        this.summaryConfig.estimateLineItemURI
      }/estimatelineitem/records/priceupdate?estimateID=${estimateId}&catalogs=${JSON.stringify(
        catalogs
      )}`,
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

  private onErrorHandler(error: Error) {
    this.logsFacade.saveLog(`There was an issue with the request: ${error.message}`, 'error');
  }
}
