import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TrimbleLibrarySearchAdapter } from '@hcworkspace/shared/estimating/content-provider/trimble-library/data-access';
import {
  MEPColumnOptions,
  createGridOptions,
  createLocalStorageSave,
  createLocalStorageLoad,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

export class TrimbleLibrarySearchConfig implements ContentSearchProviderConfig {
  components = {
    resultsComponent: {
      componentConfig: {
        gridOptions: null,
      },
    },
  };

  gridStoreKey = `library-content-search-grid-user-state-${this.authenticateApi.userId()}`;

  constructor(
    public providerKey: string,
    public providerName: string,
    public searchAdapter: TrimbleLibrarySearchAdapter,
    public columns: MEPColumnOptions[],
    public currencySymbol: string,
    private authenticateApi: AuthenticateApi
  ) {
    this.components.resultsComponent.componentConfig.gridOptions = createGridOptions({
      columns: this.columns,
      currencySymbol: this.currencySymbol,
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
