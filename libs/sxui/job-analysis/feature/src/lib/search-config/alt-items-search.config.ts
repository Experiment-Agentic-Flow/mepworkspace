import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';

import { MEPColumnOptions, MEPToolbarOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AltItemsAdapter } from '@hcworkspace/sxui/job-analysis/data-access';

export class AltItemsSearchConfig implements ContentSearchProviderConfig {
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
    public searchAdapter: AltItemsAdapter,
    public columns: MEPColumnOptions[]
  ) {
    this.components.resultsComponent.componentConfig.gridOptions = createGridOptions({
      columns: this.columns,
      toolbarOptions: this.createToolbarOptions(),
    });
  }

  public createToolbarOptions() {
    const toolBarOptions: MEPToolbarOptions = {
      visible: true,
      showColumnPicker: true,
      items: [],
      showColumnGrouping: false,
    };
    return toolBarOptions;
  }
}
