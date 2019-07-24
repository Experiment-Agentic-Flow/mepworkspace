import { Directive, HostListener, ContentChild } from '@angular/core';
import { DxTreeViewComponent } from 'devextreme-angular';

@Directive({
  selector: '[inputDirective]'
})
export class InputDirective {
  @ContentChild(DxTreeViewComponent, { static: false })
  treeView: DxTreeViewComponent;

  private selectedItemData: any;

  constructor() {}

  @HostListener('onItemClick', ['$event']) onItemClick(event) {
    this.selectedItemData = event.itemData;
    if (this.treeView) {
      if (!event.node.expanded) {
        event.component.expandItem(event.node.key);
      } else {
        event.component.collapseItem(event.node.key);
      }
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

  @HostListener('onItemRendered', ['$event']) onItemRendered(event) {
    if (event.itemData === this.selectedItemData) {
      event.itemElement.classList.add('selected-tree-item');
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
