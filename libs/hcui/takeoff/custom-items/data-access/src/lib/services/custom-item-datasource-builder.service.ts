import { inject, Inject, Injectable } from '@angular/core';
import { ContentCatalog } from '@hcworkspace/hcui/takeoff/core/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import DataSource from 'devextreme/data/data_source';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { EstimateItemUpdateNotificationsService } from '@hcworkspace/hcui/takeoff/core/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

@Injectable()
export class CustomItemDataSourceBuilderService {
  dataSource!: DataSource;
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly authApi = inject(AuthenticateApi);
  private estimateItemUpdateNotificationsService = inject(EstimateItemUpdateNotificationsService);
  private pendingKeyChange = false;
  constructor(
    @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemBaseURI,
    private toastService: MepToastService,
    private translocoService: TranslocoService
  ) {}

  /**
   * Builds a DevExtreme `DataSource` for custom estimate line items.
   *
   * - Loads from `/v1/{estimateId}/components`, filtered to `ContentCatalog.Custom`
   * - Updates via `/v2/estimatelineitem/records`
   * - Injects a Bearer token on every request via `onBeforeSend`
   *
   * @returns A new `DataSource` instance. Call this once per grid initialisation.
   */
  getDataSource() {
    let errorHandler: (error: any) => void;

    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {
        options.cache = true;
        options.headers = { ...(options.headers ?? {}), Authorization: `Bearer ${this.authApi.accessToken()}` };

        // When updating an item we send the estimateId and the component rollup key (composite of itemId, sizeString and replaceId) in the payload for the backend to process.
        // They key is automatically included and needs no additional handling at this time.
        if (method === 'update' && options.data?.values) {
          options.data.estimateId = this.estimatesApi.selectedEstimateId();
          const values = JSON.parse(options.data.values);
          this.pendingKeyChange = 'sizes' in values;
        }
        errorHandler = (error) => this.onErrorHandler(method, error);
      },
      loadUrl: `${this.estimateLineItemBaseURI}/v1/${this.estimatesApi.selectedEstimateId()}/components`,
      updateUrl: `${this.estimateLineItemBaseURI}/v2/estimatelineitem/records`,
      onUpdated: (key, values) => {
        // Notify when an item is successfully updated. This event only triggers when the update operation is successful
        this.estimateItemUpdateNotificationsService.notifyEstimateItemUpdate();
        
        // If the update included a change to the sizes, the backend will have changed the composite key of the item, 
        // in that specific case we need to reload the datasource to reflect that change in the grid.
        if (this.pendingKeyChange) {
          this.dataSource.reload();
          this.pendingKeyChange = false;
        }
        return values;
      },
      errorHandler: (error) => errorHandler(error),
    };

    const store = AspNetData.createStore(options);

    this.dataSource = new DataSource({
      store: store,
      filter: ['catalog', '=', ContentCatalog.Custom],
      reshapeOnPush: true,
    });

    return this.dataSource;
  }

  private onErrorHandler(method: any, error: Error) {
    if (method === 'update') {
      this.pendingKeyChange = false;
      this.toastService.error(this.translocoService.translate('takeoffCustomItemsDataAccess.changeNotSavedMessage'));
    } else {
      this.toastService.error(error.message);
    }
  }
}
