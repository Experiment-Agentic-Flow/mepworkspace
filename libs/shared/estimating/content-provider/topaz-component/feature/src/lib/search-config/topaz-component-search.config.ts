import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { DiscoverySearchAdapter } from '@hcworkspace/shared/estimating/content/topaz/data-access';
import {
  MEPColumnOptions,
  createGridOptions,
  createLocalStorageSave,
  createLocalStorageLoad,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

export class TopazComponentSearchConfig implements ContentSearchProviderConfig {
  components = {
    resultsComponent: {
      componentConfig: {
        gridOptions: null,
      },
    },
  };

  gridStoreKey = `topaz-content-search-grid-user-state-${this.authenticateApi.userId()}`;

  constructor(
    public providerKey: string,
    public providerName: string,
    public searchAdapter: DiscoverySearchAdapter,
    public columns: MEPColumnOptions[],
    private authenticateApi: AuthenticateApi,
    public currencySymbol?: string
  ) {
    this.components.resultsComponent.componentConfig.gridOptions = createGridOptions({
      columns: this.columns,
      currencySymbol: currencySymbol,
      allowColumnReordering: true,
      stateStoring: {
        enabled: true,
        type: 'custom',
        customSave: createLocalStorageSave({ storageKey: this.gridStoreKey }),
        customLoad: createLocalStorageLoad({ storageKey: this.gridStoreKey, deletePageSize: true }),
      },
    });
  }
}
