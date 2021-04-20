import DataSource from 'devextreme/data/data_source';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import { Inject, Injectable } from '@angular/core';
import { RequestOptions } from '../models/request-options';

import { DirectCostsLoadService } from './direct-costs-load.service';
import { DirectCostsConfig } from '../config/direct-costs.config';
import { FilterOptions } from '../models/filter-options';

@Injectable({
  providedIn: 'root',
})
export class DirectCostsService {
  constructor(
    @Inject(DirectCostsConfig) private takeoffConfig: DirectCostsConfig,
    private directCostsLoadService: DirectCostsLoadService
  ) {}

  directCostDataSource: DataSource;

  loadItems(datasource: DataSource, accessToken: string) {
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => this.onBeforeSend(method, options, accessToken),
      loadUrl: `${this.takeoffConfig.directCostURI}/directcost/records`,
      deleteUrl: `${this.takeoffConfig.directCostURI}/directcost/records`,
      updateUrl: `${this.takeoffConfig.directCostURI}/directcost/records`,
    };

    const store = AspNetData.createStore(options);
    const loadFunction = this.directCostsLoadService.getLoadFunction();

    if (loadFunction !== undefined) {
      store.load = loadFunction;
    }

    datasource = new DataSource({
      store: store,
      reshapeOnPush: true,
    });

    this.directCostDataSource = datasource;

    return datasource;
  }

  private onBeforeSend(method: any, options: any, accessToken: string): any {
    options.headers = {
      Authorization: accessToken,
    };

    return options;
  }
}
