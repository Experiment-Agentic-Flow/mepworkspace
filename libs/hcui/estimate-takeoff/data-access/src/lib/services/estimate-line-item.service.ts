import { FilterOptions } from './../models/filterOptions';
import { Observable } from 'rxjs';
import { Inject, Injectable } from '@angular/core';
import { EstimateLineItem } from '../models/estimate-line-item';
import { EstimateTakeoffConfig } from '../config/estimate-takeoff.config';
import { HttpClient } from '@angular/common/http';
import DataSource from 'devextreme/data/data_source';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import { AuditTrailLoadService } from './audit-trail-load.service';

@Injectable({
  providedIn: 'root',
})
export class EstimateLineItemService {
  headers = { headers: { 'No-Toast-On-Error': 'true' } };
  constructor(
    @Inject(EstimateTakeoffConfig) private takeoffConfig: EstimateTakeoffConfig,
    private httpClient: HttpClient,
    private auditTrailLoadService: AuditTrailLoadService
  ) {}

  addItem(estimateItem: EstimateLineItem): Observable<EstimateLineItem> {
    return this.httpClient.post<EstimateLineItem>(this.takeoffConfig.estimateLineItemURI, estimateItem, this.headers);
  }

  loadTakeoff(datasource: DataSource, accessToken: string, filterOptions: FilterOptions) {
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => this.onBeforeSend(method, options, accessToken),
      loadUrl: `${this.takeoffConfig.estimateLineItemURI}/records`,
      deleteUrl: `${this.takeoffConfig.estimateLineItemURI}/records`,
      onRemoved: () => datasource.reload(),
      onInserted: () => datasource.reload()
    };

    const store = AspNetData.createStore(options);
    const loadFunction = this.auditTrailLoadService.getLoadFunction();

    if (loadFunction !== undefined) {
      store.load = loadFunction;
    }

    datasource = new DataSource({
      store: store,
      filter: this.buildFilter(filterOptions),
    });

    return datasource;
  }

  onBeforeSend(method: any, options: any, accessToken: string): any {
    options.headers = {
      Authorization: accessToken,
    };
    return options;
  }

  buildFilter(filterOptions: FilterOptions){
    let filter = [['estimateId', '=', filterOptions.estimateId]];
    if(filterOptions.catalog){
      filter.push(['catalog', '=', filterOptions.catalog])
    }
    return filter;
  }
}
