import { Inject, Injectable } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { FilterOptions } from '../models/filter-options';
import DataSource from 'devextreme/data/data_source';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import { DataSourceLoadService } from './data-source-load.service';
import { HttpClient } from '@angular/common/http';
import { RequestOptions } from '../models/request-options';
import { take, tap } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../application-services/state.service';
import { CustomItemsConfig } from '../config/custom-items.config';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CustomItemDataSourceBuilderService {
  dataSource!: DataSource;
  constructor(
    @Inject(CustomItemsConfig) private customItemsConfig: CustomItemsConfig,
    private dataSourceLoadService: DataSourceLoadService,
    private httpClient: HttpClient,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private stateService: StateService
  ) {}

  getDataSourceConfiguration(dataSource: any, requestOptions: RequestOptions) {
    if (!requestOptions.filterOptions.estimateId) {
      throw new Error('Invalid options provided: estimate id was not provided!');
    }
    let loadUrl: string;

    if (requestOptions.filterOptions.catalog === Catalog.Custom) {
      loadUrl = `${this.customItemsConfig.estimateLineItemURI}/customlineitem/records/custom-items`;
    } else {
      loadUrl = `${this.customItemsConfig.estimateLineItemURIV2}/estimatelineitem/records`;
    }

    let errorHandler: (error: any) => void;
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {
        errorHandler = (error) => this.onErrorHandler(method, error);
        return this.stateService.accessToken$
          .pipe(
            tap((token) => (options.headers = { Authorization: `Bearer ${token}` })),
            take(1)
          )
          .toPromise();
      },
      loadUrl: loadUrl,
      updateUrl: `${this.customItemsConfig.estimateLineItemURIV2}/estimatelineitem/records`,
      errorHandler: (error) => errorHandler(error),
    };

    options.loadParams = {
      distinctBy: requestOptions.distinctBy,
      estimateId: requestOptions.filterOptions.estimateId,
    };
    const store = AspNetData.createStore(options);
    const loadFunction = this.dataSourceLoadService.getLoadFunction();

    if (loadFunction !== undefined) {
      store.load = loadFunction;
    }

    dataSource = new DataSource({
      store: store,
      filter: this.buildFilter(requestOptions.filterOptions),
      reshapeOnPush: true,
    });

    this.dataSource = dataSource;

    return of(dataSource);
  }
  
  getDataSourceConfigurationNew(dataSource: any, requestOptions: RequestOptions) {
    if (!requestOptions.filterOptions.estimateId) {
      throw new Error('Invalid options provided: estimate id was not provided!');
    }
    let loadUrl: string;

    if (requestOptions.filterOptions.catalog === Catalog.Custom) {
      loadUrl = `${this.customItemsConfig.estimateLineItemURI}/customlineitem/records/custom-items`;
    } else {
      loadUrl = `${this.customItemsConfig.estimateLineItemURIV2}/estimatelineitem/records`;
    }

    let errorHandler: (error: any) => void;
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {
        errorHandler = (error) => this.onErrorHandler(method, error);
        return this.stateService.accessToken$
          .pipe(
            tap((token) => (options.headers = { Authorization: `Bearer ${token}` })),
            take(1)
          )
          .toPromise();
      },
      loadUrl: loadUrl,
      updateUrl: `${this.customItemsConfig.estimateLineItemURIV2}/estimatelineitem/records`,
      errorHandler: (error) => errorHandler(error),
    };

    options.loadParams = {
      distinctBy: requestOptions.distinctBy,
      estimateId: requestOptions.filterOptions.estimateId,
    };
    const store = AspNetData.createStore(options);
    const loadFunction = this.dataSourceLoadService.getLoadFunction();

    if (loadFunction !== undefined) {
      store.load = loadFunction;
    }

    dataSource = new DataSource({
      store: store,
      filter: this.buildFilter(requestOptions.filterOptions),
      reshapeOnPush: true,
    });

    this.dataSource = dataSource;

    return dataSource;
  }

  customItemExists(itemId: string, estimateId: string, itemDescription: string, sizeString: string) {
    const encodedDescription = encodeURIComponent(itemDescription);
    return this.httpClient.get(
      `${this.customItemsConfig.estimateLineItemURI}/customlineitem/records/exists` +
        `?itemId=${itemId}` +
        `&estimateId=${estimateId}` +
        `&itemDescription=${encodedDescription}` +
        `&sizeString=${sizeString}`
    );
  }

  private onErrorHandler(method: any, error: Error) {
    if (method === 'update') {
      this.toastService.error(`${this.translocoService.translate('takeoffCustomItemsFeature.changeNotSavedMessage')}`);
    } else {
      this.toastService.error(error.message);
    }
  }

  private buildFilter(filterOptions: FilterOptions) {
    const filter = [['estimateId', '=', filterOptions.estimateId]];
    if (filterOptions.catalog) {
      filter.push(['catalog', '=', filterOptions.catalog]);
    }
    return filter;
  }
}
