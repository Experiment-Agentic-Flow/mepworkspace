import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { DiscoverySearchAdapter } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { MEPColumnOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

export class TopazComponentSearchConfig implements ContentSearchProviderConfig {
  components = {
    resultsComponent: {
      componentConfig: {
        gridOptions: null,
      },
    },
  };

  constructor(
    public providerKey: string,
    public providerName: string,
    public searchAdapter: DiscoverySearchAdapter,
    public columns: MEPColumnOptions[],
    public currencySymbol?: string
  ) {
    this.components.resultsComponent.componentConfig.gridOptions = createGridOptions({
      columns: this.columns,
      currencySymbol: currencySymbol
    });
  }
}
