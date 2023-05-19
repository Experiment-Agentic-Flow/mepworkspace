import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';

import { MEPColumnOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { EditComponentAdapter } from '@hcworkspace/construction-content-portal/content-tools/data-access';

export class EditComponentSearchConfig implements ContentSearchProviderConfig {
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
    public searchAdapter: EditComponentAdapter,
    public columns: MEPColumnOptions[]
  ) {
    this.components.resultsComponent.componentConfig.gridOptions = createGridOptions({
      columns: this.columns,
      onRowClick: this.onRowClick
    });
  }

  onRowClick = (event) => {
   console.log("Im clicked")
  };
}
