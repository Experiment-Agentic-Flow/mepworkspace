import { Inject, Injectable } from '@angular/core';
import { ContentCatalog } from '@hcworkspace/hcui/takeoff/shared/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { TranslocoService } from '@ngneat/transloco';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import DataSource from 'devextreme/data/data_source';
import { take, tap } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { CustomItemsConfig } from '../config/custom-items.config';

@Injectable({
  providedIn: 'root',
})
export class CustomItemDataSourceBuilderService {
  dataSource!: DataSource;
  selectedEstimateId: string;

  constructor(
    @Inject(CustomItemsConfig) private customItemsConfig: CustomItemsConfig,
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
    filter.push(['catalog', '=', ContentCatalog.Custom]);

    return filter;
  }
}
