/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Directive, HostListener, ContentChild } from '@angular/core';
import { DxTreeViewComponent } from 'devextreme-angular';
import {
  selectedClassName,
  treeViewNodeLeaf,
  treeViewItem,
  eventType,
  stateFocused,
  focusedTreeNode
} from './util-data';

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

  /**
   * On clicking an item, expand/collapse if it's a manufacturer or select/deselect the item if it's a ProductLine.
   * @param event any
   */
  @HostListener('onItemClick', ['$event']) onItemClick(event) {
    if (!this.treeView) {
      return;
    }

    if (!event.node.expanded) {
      event.component.expandItem(event.node.key);
    } else {
      event.component.collapseItem(event.node.key);
    }

    if (!event.itemData.productLineList) {
      const isSelected =
        (!this.selectedItem ||
          !this.selectedItem.itemData ||
          this.selectedItem.itemData.id !== event.itemData.id) &&
        !event.itemElement.className.includes(selectedClassName);

      if (isSelected) {
        if (this.selectedItem) {
          this.deselectElement();
        }
        this.selectedItem = event;
        this.selectedItem.itemElement.classList.add(selectedClassName);
        this.isSelection = true;
      } else {
        this.deselectElement(event);
      }
    } else if (event.event.type === eventType.DxClick) {
      // first item is on position 1 in elements list
      const firstFocusedItem = 0;
      const elements = document.getElementsByClassName(focusedTreeNode);
      elements.item(firstFocusedItem).classList.remove(stateFocused);
    }
  }

  /**
   * When list source changes, deselect element.
   */
  @HostListener('itemsChange') onItemsChange() {
    if (this.selectedItem) {
      this.deselectElement();
    }
  }

  /**
   * When items are rendered, applies the style for the selected item
   * @param event any
   */
  @HostListener('onItemRendered', ['$event']) onItemRendered(event: any) {
    const isSelected =
      (event &&
        this.selectedItem &&
        event.itemData.id === this.selectedItem.itemData.id) ||
      (this.selectedItemId && this.selectedItemId === event.itemData.id);

    if (isSelected) {
      event.itemElement.classList.add(selectedClassName);
      this.selectedItem = event;
      this.selectedItemId = undefined;
    }

    if (this.selectedItem) {
      this.isSelection = false;
    }
  }

  /**
   * Deselect item on search value change
   */
  @HostListener('searchValueChange') onSearchValueChange() {
    if (!this.isSelection && this.selectedItem) {
      this.deselectElement();
    }
  }

  /**
   * Deselects element.
   * In case the selection was made by pressing enter or losing focus,
   * we can't asign the event ot the selectedItem, so we use the event param.
   * @param event? any
   */
  deselectElement(event?: any): void {
    if (event && event.itemElement) {
      event.itemElement.classList.remove(selectedClassName);

      if (event.itemElement.parentElement) {
        event.itemElement.parentElement.classList.remove(stateFocused);
      }
    } else if (this.selectedItem && this.selectedItem.itemElement) {
      this.selectedItem.itemElement.classList.remove(selectedClassName);

      if (this.selectedItem.itemElement.parentElement) {
        this.selectedItem.itemElement.parentElement.classList.remove(
          stateFocused
        );
      }
    }

    this.selectedItem = undefined;
    this.selectedItemId = undefined;
  }

  /**
   * Selectes last element.
   * Should be used only when there is 1 item left in the list
   * and the the selection was made by key press
   */
  selectLast(): void {
    const lastElement = document
      .getElementsByClassName(treeViewNodeLeaf)
      .item(0)
      .getElementsByClassName(treeViewItem);
    lastElement.item(0).classList.add(selectedClassName);
    this.selectedItem = { itemElement: lastElement.item(0) };
  }
}
