import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { MEPColumnOptions, createGridOptions, MEPToolbarOptions } from '@hcworkspace/shared/user-interface/mep-grid';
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
      toolbarOptions: this.createToolbarOptions(),
    });
  }

  public createToolbarOptions() {
    const toolBarOptions: MEPToolbarOptions = {
      visible: true,
      showColumnPicker: true,
      items: [],
      showColumnGrouping: false
    }
    return toolBarOptions;
  }
}
