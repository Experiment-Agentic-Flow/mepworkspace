import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { MEPColumnOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TrimbleLibrarySearchAdapter } from '../adapter/trimble-library-search-adapter';

export class TrimbleLibrarySearchConfig  implements ContentSearchProviderConfig {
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
    public columns: MEPColumnOptions[]
  ) {
    this.components.resultsComponent.componentConfig.gridOptions = createGridOptions({
      columns: this.columns,
    });
  }
}
