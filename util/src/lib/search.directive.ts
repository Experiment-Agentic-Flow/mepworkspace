import { Directive, HostListener, ContentChild } from '@angular/core';
import { DxTreeViewComponent, DxListComponent } from 'devextreme-angular';

@Directive({
  selector: '[searchDirective]'
})
export class SearchDirective {
  @ContentChild(DxTreeViewComponent, { static: false })
  treeView: DxTreeViewComponent;
  @ContentChild(DxListComponent, { static: false })
  listComonent: DxListComponent;

  constructor() {}

  @HostListener('onItemClick', ['$event']) onItemClick(event) {
    let itemData = event.itemData;
    var selectedProductLine = '';
    if (itemData.productLineList) {
      if (itemData.productLineList.length === 1) {
        selectedProductLine = itemData.productLineList[0].name;
      }
    } else {
      selectedProductLine = itemData.name;
    }
    this.setSearcHBar(selectedProductLine);
  }

  private setSearcHBar(searchText: string) {
    let searchOptions = {
      text: searchText
    };

    if (this.treeView) {
      this.treeView.searchEditorOptions = searchOptions;
      this.treeView.searchValue = '';
    }

    if (this.listComonent) {
      //this.listComonent.searchEditorOptions = searchOptions;
      //this.listComonent.searchValue = '';
    }
  }
}
