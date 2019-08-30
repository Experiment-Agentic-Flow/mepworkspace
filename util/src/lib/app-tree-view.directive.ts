/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  Directive,
  HostListener,
  ContentChild,
  Output,
  EventEmitter,
  AfterViewChecked
} from '@angular/core';
import { DxTreeViewComponent } from 'devextreme-angular';

@Directive({
  selector: '[appTreeViewDirective]'
})
export class TreeViewDirective implements AfterViewChecked {
  constructor() {}

  static readonly keyCodes = {
    Backspace: 8
  };

  @ContentChild(DxTreeViewComponent, { static: false })
  treeView: DxTreeViewComponent;

  @Output() searchValueChanged = new EventEmitter<any>();

  private selectedItem: any;
  private readonly stringEmpty: string = '';
  private readonly className = 'selected-tree-item';

  private isSelection = false;

  ngAfterViewChecked(): void {
    const txtBox = this.treeView.instance.element().children[0] as HTMLElement;
    txtBox.addEventListener('keyup', this.onKeyPress);
    if (this.selectedItem) {
      const selection = document.getElementsByClassName('selected-tree-item');
      if (selection.length === 0) {
        this.selectedItem = undefined;
      }
    }
  }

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
    if (this.selectedItem) {
      this.isSelection = false;
    }
  }

  @HostListener('searchValueChange') onSearchValueChange() {
    if (!this.isSelection) {
      this.deselectElement();
      this.searchValueChanged.emit();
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
    this.isSelection = true;
  }

  deselectElement(): void {
    this.selectedItem.itemElement.classList.remove(this.className);
    this.selectedItem = undefined;
  }

  onKeyPress(event) {
    if (event.keyCode === 8) {
      const selection = document.getElementsByClassName('selected-tree-item');
      if (selection.length > 0) {
        selection[0].classList.remove('selected-tree-item');
      }
      this.searchValueChanged.emit();
    }
  }
}
