import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TrimbleLibrarySearchAdapter } from '@hcworkspace/shared/estimating/content-provider/trimble-library/data-access';
import { MEPColumnOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

export class TrimbleLibrarySearchConfig implements ContentSearchProviderConfig {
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
    public searchAdapter: TrimbleLibrarySearchAdapter,
    public columns: MEPColumnOptions[],
    public currencySymbol?: string
  ) {
    this.components.resultsComponent.componentConfig.gridOptions = createGridOptions({
      columns: this.columns,
      currencySymbol: this.currencySymbol,
    });
  }
}
