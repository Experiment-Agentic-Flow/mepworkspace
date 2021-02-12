import { Injectable } from '@angular/core';
import { LogsFacade } from '@hcworkspace/logger';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import DataSource from 'devextreme/data/data_source';
import { SummaryDataAccessConfig } from '../config/summary.config';

@Injectable({
  providedIn: 'root',
})
export class EstimateLineItemSummaryService {
  constructor(private summaryConfig: SummaryDataAccessConfig, private logsFacade: LogsFacade) {}

  getDataSource(estimateId: string, accessToken: string): DataSource {
    let options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => this.onBeforeSend(method, options, accessToken),
      loadUrl: `${this.summaryConfig.estimateLineItemURI}/summary/${estimateId}`,
      updateUrl: `${this.summaryConfig.estimateLineItemURI}/records`,
      errorHandler: (error) => this.onErrorHandler(error)
    };
    
    const store = AspNetData.createStore(options);

    const datasource = new DataSource({
      store: store,
      filter: [['estimateId', '=', estimateId]],
      reshapeOnPush: true,
    });

    return datasource;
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
