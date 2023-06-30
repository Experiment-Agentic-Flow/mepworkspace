import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import {
  ContentToolsFacade,
  EditComponentAdapter,
} from '@hcworkspace/construction-content-portal/content-tools/data-access';
import { EditComponentDetailsModel } from '@hcworkspace/construction-content-portal/content-tools/model';
import { MEPColumnOptions, createGridOptions, MEPToolbarOptions } from '@hcworkspace/shared/user-interface/mep-grid';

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
    public columns: MEPColumnOptions[],
    public contentToolsFacade: ContentToolsFacade
  ) {
    this.components.resultsComponent.componentConfig.gridOptions = createGridOptions({
      columns: this.columns,
      toolbarOptions: this.createToolbarOptions(),
      onRowClick: this.onRowClick,
    });
  }

  public onRowClick = (event) => {
    let editComponentDetails: EditComponentDetailsModel = {
      flag: true,
      productName: event.data?.productName,
    };
    this.contentToolsFacade.rowClicked(editComponentDetails);
  };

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
