import { Inject, Injectable } from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import { DataSourceLoadService } from './data-source-load.service';
import { take, tap } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../application-services/state.service';
import { CustomItemsConfig } from '../config/custom-items.config';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import {  ContentCatalogs  } from '@hcworkspace/hcui/takeoff/shared/model';


@Injectable({
  providedIn: 'root',
})
export class CustomItemDataSourceBuilderService {
  dataSource!: DataSource;
  selectedEstimateId: string;

  constructor(
    @Inject(CustomItemsConfig) private customItemsConfig: CustomItemsConfig,
    private dataSourceLoadService: DataSourceLoadService,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private stateService: StateService
  ) {
    this.stateService.selectedEstimateId$.subscribe((selectedEstimateId) => {
      this.selectedEstimateId = selectedEstimateId;
    });
  }

  getDataSourceConfiguration(dataSource: any) {
    if (!this.selectedEstimateId) {
      throw new Error('Invalid options provided: estimate id was not provided!');
    }
    let loadUrl: string;
    loadUrl = `${this.customItemsConfig.estimateLineItemURI}/customlineitem/records/custom-items`;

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
      distinctBy: 'ItemId',
      estimateId: this.selectedEstimateId,
    };
    const store = AspNetData.createStore(options);
    const loadFunction = this.dataSourceLoadService.getLoadFunction();

    if (loadFunction !== undefined) {
      store.load = loadFunction;
    }

    dataSource = new DataSource({
      store: store,
      filter: this.buildFilter(),
      reshapeOnPush: true,
    });

    this.dataSource = dataSource;

    return dataSource;
  }

  private onErrorHandler(method: any, error: Error) {
    if (method === 'update') {
      this.toastService.error(this.translocoService.translate('takeoffCustomItemsFeature.changeNotSavedMessage'));
    } else {
      this.toastService.error(error.message);
    }
  }

  private buildFilter() {
    
    const filter = [['estimateId', '=', this.selectedEstimateId]];
    filter.push(['catalog', '=', ContentCatalogs.Custom]);

    return filter;
  }
}
