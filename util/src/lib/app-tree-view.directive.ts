/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Directive, HostListener, ContentChild } from '@angular/core';
import { DxTreeViewComponent } from 'devextreme-angular';

@Directive({
  selector: '[appTreeViewDirective]'
})
export class TreeViewDirective {
  @ContentChild(DxTreeViewComponent, { static: false })
  treeView: DxTreeViewComponent;

  private selectedItem: any;
  private readonly stringEmpty: string = '';
  private readonly className = 'selected-tree-item';

  constructor() {}

  @HostListener('onItemClick', ['$event']) onItemClick(event) {
    if (this.treeView) {
      if (!event.node.expanded) {
        event.component.expandItem(event.node.key);
      } else {
        event.component.collapseItem(event.node.key);
      }
      if (!event.itemData.productLineList) {
        if (
          !this.selectedItem ||
          this.selectedItem.itemData.id !== event.itemData.id
        ) {
          if (this.selectedItem) {
            this.selectedItem.itemElement.classList.remove(this.className);
            this.selectedItem = undefined;
          }
          this.selectedItem = event;
          this.selectedItem.itemElement.classList.add(this.className);
        } else {
          this.selectedItem.itemElement.classList.remove(this.className);
          this.selectedItem = undefined;
        }
        this.setSearchBarText();
      }
    }
  }

  @HostListener('itemsChange') onItemsChange() {
    this.selectedItem = undefined;
    this.setSearchBarText();
  }

  @HostListener('onItemRendered', ['$event']) onItemRendered(event) {
    if (
      event &&
      this.selectedItem &&
      event.itemData.id === this.selectedItem.itemData.id
    ) {
      event.itemElement.classList.add(this.className);
      this.selectedItem = event;
    }
  }

  private setSearchBarText() {
    const searchOptions = {
      text:
        this.selectedItem && this.selectedItem.node
          ? this.selectedItem.node.text
          : this.stringEmpty,
      placeholder: 'Search/select'
    };
    this.treeView.searchEditorOptions = searchOptions;
    this.treeView.searchValue = this.stringEmpty;
  }
}
