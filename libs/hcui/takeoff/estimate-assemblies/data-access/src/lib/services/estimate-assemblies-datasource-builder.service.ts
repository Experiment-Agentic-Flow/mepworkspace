import { inject, Inject, Injectable } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import DataSource from 'devextreme/data/data_source';
import { take, tap } from 'rxjs/operators';
import { lastValueFrom } from 'rxjs';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimateItemUpdateNotificationsService } from '@hcworkspace/hcui/takeoff/core/data-access';

@Injectable({
  providedIn: 'root',
})
export class EstimateAssembliesDataSourceBuilderService {
  dataSource!: DataSource;
  selectedEstimateId: string;
  private estimateItemUpdateNotificationsService = inject(EstimateItemUpdateNotificationsService);

  constructor(
    @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemBaseURI: string,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private estimatesApi: EstimatesApi,
    private authenticateApi: AuthenticateApi
  ) {
    this.estimatesApi.selectedEstimateId$.subscribe((selectedEstimateId) => {
      this.selectedEstimateId = selectedEstimateId;
    });
  }

  getDataSourceConfiguration(dataSource: any) {
    if (!this.selectedEstimateId) {
      throw new Error('Invalid options provided: estimate id was not provided!');
    }
    let loadUrl: string;
    loadUrl = `${this.estimateLineItemBaseURI}/v2/assemblylineitem/records/estimate-assemblies`;

    let errorHandler: (error: any) => void;
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: async (method: any, options: any) => {
        errorHandler = (error) => this.onErrorHandler(method, error);
        const accessToken$ = this.authenticateApi.accessToken$.pipe(
          tap((token) => (options.headers = { Authorization: `Bearer ${token}` })),
          take(1)
        );
        if (method === 'update' && options.data?.values) {
          const parsed = JSON.parse(options.data.values);
          const propertyName = Object.keys(parsed)[0];
          if (propertyName == 'itemDescription') {
            this.updateRequestWithComponentIdentifiers(dataSource, options);
          }
        }
        //To promise has been deprecated in rxjs 7.0.0
        return await lastValueFrom(accessToken$);
      },
      loadUrl: loadUrl,
      updateUrl: `${this.estimateLineItemBaseURI}/v2/assemblylineitem/records/update-estimate-assembly`,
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

  private updateRequestWithComponentIdentifiers(dataSource: DataSource<any, any>, options: any) {
    // Find the item in the current data source that matches the composite key sent in the update request125
    let updateItem;
    const itemsStack = [...dataSource.items()];
    while (itemsStack.length > 0) {
      const item = itemsStack.pop();
      const rowKey = item.id;
      const updateKey = JSON.parse(options.data.key);
      if (
        updateKey.length === rowKey.length &&
        updateKey.every((updateKeyEntry, index) => updateKeyEntry === rowKey[index])
      ) {
        updateItem = item;
        break;
      }
    }

    if (updateItem) {
      options.data.itemId = updateItem.itemId;
      options.data.description = updateItem.itemDescription;
      options.data.estimateId = this.selectedEstimateId;
    }
  }

  private onErrorHandler(method: any, error: Error) {
    if (method === 'update') {
      this.toastService.error(
        this.translocoService.translate('takeoffEstimateAssembliesDataAccess.changeNotSavedMessage')
      );
    } else {
      this.toastService.error(error.message);
    }
  }

  private buildFilter() {
    const filter = [['estimateId', '=', this.selectedEstimateId]];
    return filter;
  }
}
