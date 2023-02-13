import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { DiscoverySearchAdapter } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';

export class TopazComponentSearchConfig implements ContentSearchProviderConfig {
  components = {
    resultsComponent: {
      componentConfig: {
        columnDefinitions: [],
      },
    },
  };

  constructor(
    public providerKey: string,
    public providerName: string,
    public searchAdapter: DiscoverySearchAdapter,
    public columnDefinitions: GridColumn[]
  ) {
    this.components.resultsComponent.componentConfig.columnDefinitions = columnDefinitions;
  }
}
