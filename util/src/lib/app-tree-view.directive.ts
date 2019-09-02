/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  Directive,
  HostListener,
  ContentChild,
  Output,
  EventEmitter
} from '@angular/core';
import { DxTreeViewComponent } from 'devextreme-angular';

@Directive({
  selector: '[appTreeViewDirective]'
})
export class TreeViewDirective {
  constructor() {}

  static readonly keyCodes = {
    Backspace: 8
  };

  @ContentChild(DxTreeViewComponent, { static: false })
  treeView: DxTreeViewComponent;

  selectedItem: any;
  selectedItemId: string;
  private isSelection = false;
  private readonly className = 'selected-tree-item';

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
            this.deselectElement();
          }
          this.selectedItem = event;
          this.selectedItem.itemElement.classList.add(this.className);
          this.isSelection = true;
        } else {
          this.deselectElement();
        }
      }
    }
  }

  @HostListener('itemsChange') onItemsChange() {
    this.selectedItem = undefined;
  }

  @HostListener('onItemRendered', ['$event']) onItemRendered(event) {
    if (
      (event &&
        this.selectedItem &&
        event.itemData.id === this.selectedItem.itemData.id) ||
      (this.selectedItemId && this.selectedItemId === event.itemData.id)
    ) {
      event.itemElement.classList.add(this.className);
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

  deselectElement(): void {
    this.selectedItem.itemElement.classList.remove(this.className);
    this.selectedItem = undefined;
  }

  onKeyPress(event) {
    if (event.keyCode === TreeViewDirective.keyCodes.Backspace) {
      const selection = document.getElementsByClassName('selected-tree-item');
      if (selection.length > 0) {
        selection[0].classList.remove('selected-tree-item');
      }
    }
  }
}
