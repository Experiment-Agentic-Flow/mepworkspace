/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Directive, HostListener, ContentChild } from '@angular/core';
import { DxTreeViewComponent } from 'devextreme-angular';

@Directive({
  selector: '[appTreeViewDirective]'
})
export class TreeViewDirective {
  constructor() {}

  @ContentChild(DxTreeViewComponent, { static: false })
  treeView: DxTreeViewComponent;

  selectedItem: any;
  selectedItemId: string;
  private isSelection = false;
  readonly selectedClassName = 'selected-tree-item';

  @HostListener('onItemClick', ['$event']) onItemClick(event) {
    if (this.treeView) {
      if (!event.node.expanded) {
        event.component.expandItem(event.node.key);
      } else {
        event.component.collapseItem(event.node.key);
      }
      if (!event.itemData.productLineList) {
        if (
          (!this.selectedItem ||
            !this.selectedItem.itemData ||
            this.selectedItem.itemData.id !== event.itemData.id) &&
          !event.itemElement.className.includes(this.selectedClassName)
        ) {
          if (this.selectedItem) {
            this.deselectElement();
          }
          this.selectedItem = event;
          this.selectedItem.itemElement.classList.add(this.selectedClassName);
          this.isSelection = true;
        } else {
          this.deselectElement(event);
        }
      }
    }
  }

  @HostListener('itemsChange') onItemsChange() {
    if (this.selectedItem) {
      this.deselectElement();
    }
  }

  @HostListener('onItemRendered', ['$event']) onItemRendered(event) {
    if (
      (event &&
        this.selectedItem &&
        event.itemData.id === this.selectedItem.itemData.id) ||
      (this.selectedItemId && this.selectedItemId === event.itemData.id)
    ) {
      event.itemElement.classList.add(this.selectedClassName);
      this.selectedItem = event;
      this.selectedItemId = undefined;
    }
    if (this.selectedItem) {
      this.isSelection = false;
    }
  }

  @HostListener('searchValueChange') onSearchValueChange() {
    if (!this.isSelection) {
      this.deselectElement();
    }
  }

  deselectElement(event?: any): void {
    if (event) {
      event.itemElement.classList.remove(this.selectedClassName);
    } else {
      this.selectedItem.itemElement.classList.remove(this.selectedClassName);
    }
    this.selectedItem = undefined;
    this.selectedItemId = undefined;
  }

  selectLast(): void {
    const lastElement = document
      .getElementsByClassName('dx-treeview-node-is-leaf')
      .item(0)
      .getElementsByClassName('dx-treeview-item');
    lastElement.item(0).classList.add(this.selectedClassName);
    this.selectedItem = { itemElement: lastElement.item(0) };
  }
}
