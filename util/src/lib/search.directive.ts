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
    if (!itemData.productLineList) {
      selectedProductLine = itemData.name;
    }
    if (selectedProductLine) {
      this.setSearcHBar(selectedProductLine);
    }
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
