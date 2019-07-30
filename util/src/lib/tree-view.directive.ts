import { Directive, HostListener, ContentChild } from '@angular/core';
import { DxTreeViewComponent } from 'devextreme-angular';

@Directive({
  selector: '[treeViewDirective]'
})
export class TreeViewDirective {
  @ContentChild(DxTreeViewComponent, { static: false })
  treeView: DxTreeViewComponent;

  private selectedItemData: any;
  private readonly stringEmpty: string = '';

  constructor() {}

  ngAfterContentInit() {
    this.setSearchBarText();
  }

  @HostListener('onItemClick', ['$event']) onItemClick(event) {
    if (this.treeView) {
      if (!event.node.expanded) {
        event.component.expandItem(event.node.key);
      } else {
        event.component.collapseItem(event.node.key);
      }
      let itemData = event.itemData;
      if (!itemData.productLineList) {
        if (this.selectedItemData !== itemData) {
          this.selectedItemData = itemData;
        } else {
          this.selectedItemData = undefined;
        }
        this.setSearchBarText();
      }
    }
  }

  @HostListener('itemsChange') onItemsChange() {
    this.selectedItemData = undefined;
    this.setSearchBarText();
  }

  @HostListener('onItemRendered', ['$event']) onItemRendered(event) {
    if (event.itemData === this.selectedItemData) {
      event.itemElement.classList.add('selected-tree-item');
    }
  }

  private setSearchBarText() {
    let searchOptions = {
      text: this.selectedItemData
        ? this.selectedItemData.name
        : this.stringEmpty,
      placeholder: 'Search/select'
    };
    this.treeView.searchEditorOptions = searchOptions;
    this.treeView.searchValue = this.stringEmpty;
  }
}
