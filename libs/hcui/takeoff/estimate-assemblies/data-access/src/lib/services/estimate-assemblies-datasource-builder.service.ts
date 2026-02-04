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
          tap((token) => {
            options.headers = {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            };
          }),
          take(1)
        );
        if (method === 'update') {
          if (options.data?.values) {
            this.updateRequestBodyWithData(options);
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

  private updateRequestBodyWithData(options: any) {
    // Override HTTP method to PATCH to match backend endpoint
    options.method = 'PATCH';
    // Parse values - handle both string and object formats
    const parsedValue = typeof options.data.values === 'string' ? JSON.parse(options.data.values) : options.data.values;
    const propertyName = Object.keys(parsedValue)[0];

    if (propertyName == 'itemDescription') {
      // Parse key - handle both JSON string array and plain string
      let itemId: string;
      if (typeof options.data.key === 'string') {
        try {
          // the key might be a JSON string representing an array
          const keyArray = JSON.parse(options.data.key);
          itemId = Array.isArray(keyArray) ? keyArray[0] : options.data.key;
        } catch {
          // If parsing fails, it's already a plain string (the ID)
          itemId = options.data.key;
        }
      } else if (Array.isArray(options.data.key)) {
        itemId = options.data.key[0];
      } else {
        itemId = options.data.key;
      }

      // Create the request body object for the PATCH endpoint
      const requestBody = {
        itemId: itemId,
        itemDescription: parsedValue.itemDescription,
        estimateId: this.selectedEstimateId,
      };
      // Replace options.data with the JSON string body
      options.data = JSON.stringify(requestBody);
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
