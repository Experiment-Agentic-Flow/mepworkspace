import { inject, Inject, Injectable } from '@angular/core';
import { ContentCatalog } from '@hcworkspace/hcui/takeoff/core/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import DataSource from 'devextreme/data/data_source';
import { take, tap } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { EstimateItemUpdateNotificationsService } from '@hcworkspace/hcui/takeoff/core/data-access';

@Injectable({
  providedIn: 'root',
})
export class CustomItemDataSourceBuilderService {
  dataSource!: DataSource;
  selectedEstimateId: string;
  private estimateItemUpdateNotificationsService = inject(EstimateItemUpdateNotificationsService);

  constructor(
    @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemBaseURI,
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
    loadUrl = `${this.estimateLineItemBaseURI}/customlineitem/records/custom-items`;

    let errorHandler: (error: any) => void;
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {
        options.cache = true;

        if (method === 'update' && options.data?.values) {
          options.data.estimateId = this.selectedEstimateId;

          const parsed = JSON.parse(options.data.values);

          const propertyName = Object.keys(parsed)[0];
          switch (propertyName) {
            case 'catalogNumber':
            case 'itemDescription':
            case 'itemType':
            case 'manufacturer':
            case 'material':
            case 'sizes':
              this.updateRequestWithComponentIdentifiers(dataSource, options);
              break;
          }

        }
        errorHandler = (error) => this.onErrorHandler(method, error);
        return this.stateService.accessToken$
          .pipe(
            tap((token) => (options.headers = { Authorization: `Bearer ${token}` })),
            take(1)
          )
          .toPromise();
      },
      loadUrl: loadUrl,
      updateUrl: `${this.estimateLineItemBaseURI}/v2/estimatelineitem/records`,
      onUpdated: (key, values) => {
        // Notify audit trail only when an item is successfully updated
        if (key) {
          this.estimateItemUpdateNotificationsService.notifyEstimateItemUpdate();
        }
        return values;
      },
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
      this.toastService.error(this.translocoService.translate('takeoffCustomItemsDataAccess.changeNotSavedMessage'));
    } else {
      this.toastService.error(error.message);
    }
  }

  private buildFilter() {
    const filter = [['estimateId', '=', this.selectedEstimateId]];
    filter.push(['catalog', '=', ContentCatalog.Custom]);

    return filter;
  }

  private updateRequestWithComponentIdentifiers(dataSource: DataSource<any, any>, options: any) {
    // Find the item in the current data source that matches the composite key sent in the update request
    let updateItem;
    const itemsStack = [...dataSource.items()];
    while (itemsStack.length > 0) {
      const item = itemsStack.pop();

      const rowKey = item.id;
      const updateKey = JSON.parse(options.data.key);
      const keysMatch = JSON.stringify(updateKey) === JSON.stringify(rowKey);

      if (keysMatch) {
        updateItem = item;
        break;
      }
    }

    if (updateItem) {
      options.data.key = JSON.stringify([]);
      options.data.itemId = updateItem.itemId;
    }
  }
}
