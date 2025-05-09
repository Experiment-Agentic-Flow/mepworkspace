import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TrimbleLibrarySearchAdapter } from '@hcworkspace/shared/estimating/content-provider/trimble-library/data-access';
import { MEPColumnOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

export class TrimbleLibrarySearchConfig implements ContentSearchProviderConfig {
  components = {
    resultsComponent: {
      componentConfig: {
        gridOptions: null,
      },
    },
  };

  userId = this.authenticateApi.userId();
  gridStoreKey = `library-content-search-grid-user-state-${this.userId}-estimateId-${this.estimatesApi.selectedEstimateId()}`;

  constructor(
    public providerKey: string,
    public providerName: string,
    public searchAdapter: TrimbleLibrarySearchAdapter,
    public columns: MEPColumnOptions[],
    public currencySymbol: string,
    private authenticateApi: AuthenticateApi,
    private estimatesApi: EstimatesApi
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
    return JSON.parse(localStorage.getItem(gridStoreKey));
  }

  private customSave(state: any, gridStoreKey: string) {
    state.selectedRowKeys = []; // Empties selected row keys before state is saved
    localStorage.setItem(gridStoreKey, JSON.stringify(state));
  }
}
