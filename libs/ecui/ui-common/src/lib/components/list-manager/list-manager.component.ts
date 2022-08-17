import { Component, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { KeyboardEventKey } from 'libs/ecui/ui-common/src/lib/components/common/keyboard';
import { TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { Key } from 'ts-key-enum';

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'list-manager',
  templateUrl: './list-manager.component.html',
  styleUrls: [
    './list-manager.component.scss'
  ]
})
export class ListManagerComponent implements OnDestroy {
  @Input() id: string;
  @Input() hintItems: string[]; //e.g. the file's column headings
  @Input() mappedItems: string[]; //the selected items in the order of hintItems
  @Input() availableItems: string[]; //the items the user can choose from to populate the mappedItems

  @Input() hintListLabel: string = "Map To"; //the label above the left list
  @Input() availableListLabel: string = "Assign From"; //the label above the right list

  @Output() close = new EventEmitter<string[]>();

  private translationLanguageChanged: TranslationLanguageChanged;

  assignText = "Assign";
  removeText = "Remove";
  moveUpText = "Move Up";
  moveDownText = "Move Down";

  selectedItemList1: number;
  selectedItemList2: number;

  constructor(public translation: TranslocoService) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.loadTranslations();
  }

  loadTranslations() {
    // this.assignText = this.translation.translate("listManager.assign");
    // this.removeText = this.translation.translate("listManager.remove");
    // this.moveUpText = this.translation.translate("listManager.moveUp");
    // this.moveDownText = this.translation.translate("listManager.moveDown");
  }

  languageChanged() {
    this.loadTranslations();
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
  }

  clickList1(index: number) {
    this.selectedItemList1 = index;
  }

  clickList2(index: number) {
    this.selectedItemList2 = index;
  }

  onKeyDown(event: KeyboardEvent) {
    switch (event.key) {
      case '1': //set focus to list 1
        if (this.hintItems && this.hintItems.length) {
          if (this.selectedItemList1 == undefined)
            this.selectedItemList1 = 0;
          var element = document.getElementById("listmgr_list1_item" + this.selectedItemList1);
          if (element)
            element.focus();
        }
        break;

      case '2': //set focus to list 2
        if (this.hintItems && this.hintItems.length) {
          if (this.selectedItemList2 == undefined)
            this.selectedItemList2 = 0;
          var element = document.getElementById("listmgr_list2_item" + this.selectedItemList2);
          if (element)
            element.focus();
        }
        break;
    }
  }

  onKeyDownRowList1(event: KeyboardEvent, index: number) {
    let processed = true;
    let select: number;

    switch (event.key) {
      case '2': //set focus to list 2
        if (this.selectedItemList2 == undefined)
          this.selectedItemList2 = 0;
        const element = document.getElementById("listmgr_list2_item" + this.selectedItemList2);
        if (element)
          element.focus();
        break;

      case KeyboardEventKey.Enter:
      case 'a':
        if (this.selectedItemList1 >= 0 && this.selectedItemList2 >= 0)
          this.mappedItems[this.selectedItemList1] = this.availableItems[this.selectedItemList2];
        break;

      case KeyboardEventKey.Space:
        this.selectedItemList1 = index;
        select = index;
        break;

      case KeyboardEventKey.ArrowDown:
        if (event.ctrlKey) {
          this.onMoveDown();
        }
        else if (this.selectedItemList1 + 1 < this.hintItems.length) {
          this.selectedItemList1 = this.selectedItemList1 + 1;
          select = this.selectedItemList1;
        }
        break;

      case KeyboardEventKey.ArrowUp:
        if (event.ctrlKey) {
          this.onMoveUp();
        }
        else if (this.selectedItemList1 - 1 >= 0) {
          this.selectedItemList1 = this.selectedItemList1 - 1;
          select = this.selectedItemList1;
        }
        break;

      case KeyboardEventKey.Delete:
        this.mappedItems[this.selectedItemList1] = undefined;
        break;
      
      default:
        processed = false;
        break;
    }

    if (select !== undefined) {
      const element = document.getElementById("listmgr_list1_item" + select);
      if (element)
        element.focus();
    }

    if (processed) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  onKeyUpRowList1(event: KeyboardEvent, index: number) {
    let processed = true;
    let select: number;

    switch (event.key) {
      case Key.Enter:
        break;

      default:
        processed = false
        break;
    }

    if (processed) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  onKeyDownRowList2(event: KeyboardEvent, index: number) {
    let processed = true;
    let select: number;

    switch (event.key) {
      case '1': //set focus to list 1
        if (this.selectedItemList1 == undefined)
          this.selectedItemList1 = 0;
        const element = document.getElementById("listmgr_list1_item" + this.selectedItemList1);
        if (element)
          element.focus();
        break;

      case KeyboardEventKey.Enter:
      case 'a':
        if (this.selectedItemList1 >= 0 && this.selectedItemList2 >= 0)
          this.mappedItems[this.selectedItemList1] = this.availableItems[this.selectedItemList2];
        break;

      case KeyboardEventKey.Space:
        this.selectedItemList2 = index;
        select = index;
        break;

      case KeyboardEventKey.ArrowDown:
        if (this.selectedItemList2 + 1 < this.availableItems.length) {
          this.selectedItemList2 = this.selectedItemList2 + 1;
          select = this.selectedItemList2;
        }
        break;

      case KeyboardEventKey.ArrowUp:
        if (this.selectedItemList2 - 1 >= 0) {
          this.selectedItemList2 = this.selectedItemList2 - 1;
          select = this.selectedItemList2;
        }
        break;
      
      default:
        processed = false;
        break;
    }

    if (select !== undefined) {
      const element = document.getElementById("listmgr_list2_item" + select);
      if (element)
        element.focus();
    }

    if (processed) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  onKeyUpRowList2(event: KeyboardEvent, index: number) {
    let processed = true;
    let select: number;

    switch (event.key) {
      case Key.Enter:
        break;

      default:
        processed = false
        break;
    }

    if (processed) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  doubleClickList1(index: number) {
    if (this.selectedItemList1 != undefined) {
      this.mappedItems[this.selectedItemList1] = undefined;
    }
  }

  doubleClickList2(index: number) {
    if (this.selectedItemList1 != undefined && this.selectedItemList2 != undefined) {
      this.mappedItems[this.selectedItemList1] = this.availableItems[this.selectedItemList2];
    }
  }

  onAssign() {
    this.mappedItems[this.selectedItemList1] = this.availableItems[this.selectedItemList2];
  }

  onRemove() {
    this.mappedItems[this.selectedItemList1] = undefined;
  }

  onMoveUp() {
    if (this.selectedItemList1 - 1 >= 0) {
      //save the mapped value
      const mapped = this.mappedItems[this.selectedItemList1];
      //delete the value
      this.mappedItems[this.selectedItemList1] = undefined;
      //move the selection up one
      this.selectedItemList1 = this.selectedItemList1 - 1;
      //assign the mapped value
      this.mappedItems[this.selectedItemList1] = mapped;
      //set focus
      const element = document.getElementById("listmgr_list1_item" + this.selectedItemList1);
      if (element)
        element.focus();
    }
  }

  onMoveDown() {
    if (this.selectedItemList1 + 1 < this.hintItems.length) {
      //save the mapped value
      const mapped = this.mappedItems[this.selectedItemList1];
      //delete the value
      this.mappedItems[this.selectedItemList1] = undefined;
      //move the selection down one
      this.selectedItemList1 = this.selectedItemList1 + 1;
      //assign the mapped value
      this.mappedItems[this.selectedItemList1] = mapped;
      //set focus
      const element = document.getElementById("listmgr_list1_item" + this.selectedItemList1);
      if (element)
        element.focus();
    }
  }

  static deepCopy<T>(source: T): T {
    return Array.isArray(source)
    ? source.map(item => this.deepCopy(item))
    : source instanceof Date
    ? new Date(source.getTime())
    : source && typeof source === 'object'
    ? Object.getOwnPropertyNames(source).reduce((o, prop) => {
       Object.defineProperty(o, prop, Object.getOwnPropertyDescriptor(source, prop));
       o[prop] = this.deepCopy(source[prop]);
       return o;
       }, Object.create(Object.getPrototypeOf(source)))
    : source as T;
  }
}