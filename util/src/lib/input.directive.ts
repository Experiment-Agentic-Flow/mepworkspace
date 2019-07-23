import { Directive, HostListener, ContentChild } from '@angular/core';
import { DxTreeViewComponent, DxListComponent } from 'devextreme-angular';

@Directive({
  selector: '[inputDirective]'
})
export class InputDirective {
  @ContentChild(DxTreeViewComponent, { static: false })
  treeView?: DxTreeViewComponent;
  @ContentChild(DxListComponent, { static: false })
  listComponent?: DxListComponent;

  constructor() {}

  @HostListener('onItemClick', ['$event']) onItemClick(event) {
    let itemData = event.itemData;
    var selectedItem = '';
    if (!itemData.productLineList) {
      selectedItem = itemData.name ? itemData.name : itemData.selectedItemValue;
      this.setSearchBarText(selectedItem);
    }
  }

  private setSearchBarText(searchText: string) {
    let searchOptions = {
      text: searchText
    };

    if (this.treeView) {
      this.treeView.searchEditorOptions = searchOptions;
      this.treeView.searchValue = '';
    }

    if (this.listComponent) {
      this.listComponent.searchEditorOptions = searchOptions;
      this.listComponent.searchValue = '';
    }
  }
}
