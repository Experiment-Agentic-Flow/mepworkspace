import { inject, Inject, Injectable } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import DataSource from 'devextreme/data/data_source';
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
        const accessToken = this.authenticateApi.accessToken();
        options.headers = {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        };
        if (method === 'update') {
          if (options.data?.values) {
            this.updateRequestBodyWithData(this.dataSource, options);
          }
        }
      },
      loadUrl: loadUrl,
      updateUrl: `${this.estimateLineItemBaseURI}/v2/assemblylineitem/update-estimate-assembly`,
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

  private updateRequestBodyWithData(dataSource: any, options: any) {
    // Override HTTP method to POST to match backend endpoint
    options.method = 'POST';
    // Find the item in the current data source that matches the composite key sent in the update request125
    let updateItem;
    const itemsStack = [...dataSource.items()];
    while (itemsStack.length > 0) {
      const item = itemsStack.pop();
      const rowKey = item.id;
      const updateKey = this.parseKeyValues(options.data.key);
      if (
          updateKey.length === rowKey.length &&
          updateKey.every((updateKeyEntry, index) => updateKeyEntry === rowKey[index])
        ) {
        updateItem = item;
        break;
      }
    }
    // Parse values - handle both string and object formats
    const parsedValue = typeof options.data.values === 'string' ? JSON.parse(options.data.values) : options.data.values;
    const propertyName = Object.keys(parsedValue)[0];

    if (propertyName == 'itemDescription' && updateItem) {
      // Create the request body object for the PATCH endpoint
      const requestBody = {
        itemId: updateItem.itemId,
        itemDescription: parsedValue.itemDescription,
        estimateId: this.selectedEstimateId,
      };
      // Replace options.data with the JSON string body
      options.data = JSON.stringify(requestBody);
    }
  }

  private parseKeyValues(key: any): string[] {
    try {
      // the key might be a JSON string representing an array
      const keyArray = JSON.parse(key);
      return Array.isArray(keyArray) ? keyArray : [key];
    } catch {
      // If parsing fails, it's already a plain string (the ID)
      return [key];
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
