import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TrimbleLibrarySearchAdapter } from '@hcworkspace/shared/estimating/content-provider/trimble-library/data-access';
import { MEPColumnOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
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
        customSave: (state) => {
          this.customSave(state, this.gridStoreKey);
        },
        customLoad: () => {
          return this.customLoad(this.gridStoreKey);
        },
      },
    });
  }

  private customLoad(gridStoreKey: string): any {
    const storedState = localStorage.getItem(gridStoreKey);
    const state = JSON.parse(storedState);
     if (!state || typeof state !== 'object') {
      return state;
    }
    if ('pageIndex' in state) {
      delete state.pageIndex; // Delete pageIndex to avoid issues with pagination
    }
    if ('pageSize' in state) {
      delete state.pageSize; // Delete pageSize to ensure it uses the default value from the grid options
    }

    return state;
  }

  private customSave(state: any, gridStoreKey: string) {
    state.selectedRowKeys = []; // Empties selected row keys before state is saved
    localStorage.setItem(gridStoreKey, JSON.stringify(state));
  }
}
