import { Directive, HostListener, ContentChild } from '@angular/core';
import { DxTreeViewComponent } from 'devextreme-angular';

@Directive({
  selector: '[inputDirective]'
})
export class InputDirective {
  @ContentChild(DxTreeViewComponent, { static: false })
  treeView: DxTreeViewComponent;

  constructor() {}

  @HostListener('onItemClick', ['$event']) onItemClick(event) {
    if (this.treeView) {
      event.component.expandItem(event.node.key);
      let itemData = event.itemData;
      var selectedItem = '';
      if (!itemData.productLineList) {
        selectedItem = itemData.name
          ? itemData.name
          : itemData.selectedItemValue;
        this.setSearchBarText(selectedItem);
      }
    }
  }

  private setSearchBarText(searchText: string) {
    let searchOptions = {
      text: searchText
    };
    this.treeView.searchEditorOptions = searchOptions;
    this.treeView.searchValue = '';
  }
}
