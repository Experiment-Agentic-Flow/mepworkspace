import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { LogsFacade } from '@hcworkspace/logger';
import { createStore, Options } from 'devextreme-aspnet-data-nojquery';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';
import { Observable } from 'rxjs';
import { SummaryDataAccessConfig } from '../config/summary.config';
import { SummaryNotification } from '../models/summary-notification-model';

@Injectable({
  providedIn: 'root',
})
export class EstimateLineItemSummaryService {

  constructor(
    private httpClient: HttpClient,
    private summaryConfig: SummaryDataAccessConfig,
    private logsFacade: LogsFacade
  ) {}

  getDataSourceConfiguration(estimateId: string, accessToken: string): { store: CustomStore, dataSource: DataSource } {
    let options: Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => this.onBeforeSend(method, options, accessToken),
      loadUrl: `${this.summaryConfig.estimateLineItemURI}/records/summary/${estimateId}`,
      updateUrl: `${this.summaryConfig.estimateLineItemURI}/records/summary`,
      errorHandler: (error) => this.onErrorHandler(error)
    };
    
    const store = createStore(options);

    const dataSource = new DataSource({
      store: store,
      filter: [['estimateId', '=', estimateId]],
      reshapeOnPush: true,
    });

    return { store, dataSource };
  }

  getMissingLaborAndNetPriceItemsCount(estimateId: string): Observable<SummaryNotification> {
    return this.httpClient.get<SummaryNotification>(
      this.summaryConfig.estimateLineItemURI + '/records/summary/notifications?estimateID=' + estimateId,
      { headers: { 'No-Toast-On-Error': 'true' } }
    );
  }

  private onBeforeSend(method: any, options: any, accessToken: string): any {
    options.headers = {
      Authorization: accessToken,
    };
    return options;
  }

  private onErrorHandler(error: Error) {
    this.logsFacade.saveLog(`There was an issue with the request: ${error.message}`, 'error');
  }
}
