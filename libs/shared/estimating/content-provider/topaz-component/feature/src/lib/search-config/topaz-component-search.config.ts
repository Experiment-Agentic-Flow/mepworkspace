import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { DiscoverySearchAdapter } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { MEPColumnOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

export class TopazComponentSearchConfig implements ContentSearchProviderConfig {
  components = {
    resultsComponent: {
      componentConfig: {
        gridOptions: null,
      },
    },
  };

  userId = this.authenticateApi.userId();
  gridStoreKey = `topaz-content-search-grid-user-state-${this.userId}-estimateId-${this.estimatesApi.selectedEstimateId()}`;

  constructor(
    public providerKey: string,
    public providerName: string,
    public searchAdapter: DiscoverySearchAdapter,
    public columns: MEPColumnOptions[],
    private authenticateApi: AuthenticateApi,
    private estimatesApi: EstimatesApi,
    public currencySymbol?: string
  ) {
    this.components.resultsComponent.componentConfig.gridOptions = createGridOptions({
      columns: this.columns,
      currencySymbol: currencySymbol,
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
