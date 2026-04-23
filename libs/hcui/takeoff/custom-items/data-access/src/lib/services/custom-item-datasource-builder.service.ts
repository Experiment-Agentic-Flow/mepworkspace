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

@Injectable({
  providedIn: 'root',
})
export class CustomItemDataSourceBuilderService {
  dataSource!: DataSource;
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly authApi = inject(AuthenticateApi);
  private estimateItemUpdateNotificationsService = inject(EstimateItemUpdateNotificationsService);

  constructor(
    @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemBaseURI,
    private toastService: MepToastService,
    private translocoService: TranslocoService
  ) {}

  getDataSource() {
    let errorHandler: (error: any) => void;

    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {
        options.cache = true;
        options.headers = { Authorization: `Bearer ${this.authApi.accessToken()}` };
        
        // When updating an item, we need to send the estimateId and itemId in the payload for the backend to process 
        // the update correctly. The itemId needs to be extracted from the key which is a composite of the itemId and sizeString
        if (method === 'update' && options.data?.values) {
          options.data.estimateId = this.estimatesApi.selectedEstimateId();
          options.data.itemId = JSON.parse(options.data.key).itemId;
          options.data.key = JSON.stringify([]);
        }
        errorHandler = (error) => this.onErrorHandler(method, error);
      },
      loadUrl: `${this.estimateLineItemBaseURI}/v1/${this.estimatesApi.selectedEstimateId()}/components`,
      updateUrl: `${this.estimateLineItemBaseURI}/v2/estimatelineitem/records`,
      onUpdated: (key, values) => {
        // Notify when an item is successfully updated
        this.estimateItemUpdateNotificationsService.notifyEstimateItemUpdate();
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
      this.toastService.error(this.translocoService.translate('takeoffCustomItemsDataAccess.changeNotSavedMessage'));
    } else {
      this.toastService.error(error.message);
    }
  }
}
