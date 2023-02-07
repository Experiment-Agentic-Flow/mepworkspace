import { Component, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { KeyboardEventKey } from "@hcworkspace/ecui/ui-common";
import { TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'list-manager',
  templateUrl: './list-manager.component.html',
  styleUrls: [
    './list-manager.component.scss'
  ]
})
export class ListManagerComponent implements OnDestroy {
  @Input() id: string = "list-manager";
  @Input() listHeight: string;
  @Input() mapToItems: string[]; //e.g. the file's column headings
  @Input() mappedItems: string[]; //the available items the user mapped in the same index and order of mapToItems
  originalAvailableItems: string[]; //the items the user can choose from to assign to the mappedItems
  displayAvailableItems: string[];

  @Input('availableItems') set setAvailableItem(availableItems: string[]) {
    if(availableItems)
    this.originalAvailableItems = [...availableItems];
    this.displayAvailableItems = availableItems;
  }

  @Input() mapToListLabel: string = "Map To"; //the label above the left side of the left list
  @Input() mappedLabel: string = "Mapped"; //the label above the right side of the left list
  @Input() availableListLabel: string = "Assign From"; //the label above the right list

  @Output() close = new EventEmitter<string[]>();
  @Output() selectedListItem = new EventEmitter();

  private translationLanguageChanged: TranslationLanguageChanged;

  assignText = "Assign";
  removeText = "Remove";
  moveUpText = "Move Up";
  moveDownText = "Move Down";

  selectedItemList1: number = 0;
  selectedItemList2: number = 0;

  constructor(public translation: TranslocoService) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.loadTranslations();
  }

  loadTranslations() {
    this.assignText = this.translation.translate("listManager.assign");
    this.removeText = this.translation.translate("listManager.remove");
    this.moveUpText = this.translation.translate("listManager.moveUp");
    this.moveDownText = this.translation.translate("listManager.moveDown");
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
        var element = document.getElementById(this.id + "-list1");
        if (element)
          element.focus();
        break;

      case '2': //set focus to list 2
        var element = document.getElementById(this.id + "-list2");
        if (element)
          element.focus();
        break;
    }
  }

  onKeyDownList1(event: KeyboardEvent) {
    let processed = true;
    let select: number;

    switch (event.key) {
      case '2': //set focus to list 2
        const element = document.getElementById(this.id + "-list2");
        if (element)
          element.focus();
        break;

      case KeyboardEventKey.Enter:
      case 'a':
        if (this.selectedItemList1 < this.mappedItems.length && this.selectedItemList2 < this.displayAvailableItems.length)
          this.mappedItems[this.selectedItemList1] = this.displayAvailableItems[this.selectedItemList2];
        break;

      case KeyboardEventKey.ArrowDown:
        if (event.ctrlKey) {
          this.onMoveDown();
        }
        else if (this.selectedItemList1 + 1 < this.mapToItems.length) {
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
      const element = document.getElementById(this.id + "-list1-item" + select);
      if (element)
      {
        element.scrollIntoView({block: "nearest", inline: "nearest"});
      }
    }

    if (processed) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  onKeyUpList1(event: KeyboardEvent) {
    let processed = true;
    let select: number;

    switch (event.key) {
      case KeyboardEventKey.Enter:
        break;

      default:
        processed = false;
        break;
    }

    if (processed) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  onKeyDownList2(event: KeyboardEvent) {
    let processed = true;
    let select: number;

    switch (event.key) {
      case '1': //set focus to list 1
        const element = document.getElementById(this.id + "-list1");
        if (element)
          element.focus();
        break;

      case KeyboardEventKey.Enter:
      case 'a':
        if (this.selectedItemList2 < this.displayAvailableItems.length)
          this.mappedItems[this.selectedItemList1] = this.displayAvailableItems[this.selectedItemList2];
        break;

      case KeyboardEventKey.ArrowDown:
        if (this.selectedItemList2 + 1 < this.displayAvailableItems.length) {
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
      const element = document.getElementById(this.id + "-list2-item" + select);
      if (element) {
        element.scrollIntoView({block: "nearest", inline: "nearest"});
      }
    }

    if (processed) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  onKeyUpList2(event: KeyboardEvent) {
    let processed = true;
    let select: number;

    switch (event.key) {
      case KeyboardEventKey.Enter:
        break;

      default:
        processed = false;
        break;
    }

    if (processed) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  doubleClickList1(index: number) {
    if (this.selectedItemList1 != undefined) {
      this.onRemove();
    }   
  }

  doubleClickList2(index: number) {
    if (this.selectedItemList1 != undefined && this.selectedItemList2 != undefined) {
      this.onAssign();
    }  
  }
  
  reloadDisplayAvailableItems() {
    if(this.mappedItems.length > 0) {
      let uniqueValues = this.originalAvailableItems.filter((o) => this.mappedItems.indexOf(o) === -1);
      this.displayAvailableItems = uniqueValues;
      console.log("this.displayAvailableItems.length",this.displayAvailableItems.length);
    }
  }

  onAssign() {
    if (this.selectedItemList2 < this.displayAvailableItems.length)
      this.mappedItems[this.selectedItemList1] = this.displayAvailableItems[this.selectedItemList2];
      let hasCode = this.mappedItems.find(field => field === "Code");
      if(hasCode) {
        this.selectedListItem.emit();
      }
      this.reloadDisplayAvailableItems();
  }

  onRemove() {
    this.mappedItems[this.selectedItemList1] = undefined;
    this.reloadDisplayAvailableItems();
  }

  onMoveUp() {
    if (this.selectedItemList1 - 1 >= 0) {
      //get the mapped value that we are moving
      const mappedFrom = this.mappedItems[this.selectedItemList1];
      //get the value of the slot we are moving to
      const mappedTo = this.mappedItems[this.selectedItemList1 - 1];
      //swap the values
      this.mappedItems[this.selectedItemList1 - 1] = mappedFrom;
      this.mappedItems[this.selectedItemList1] = mappedTo;
      //move the selection up one
      this.selectedItemList1 = this.selectedItemList1 - 1;
      //set focus
      const element = document.getElementById(this.id + "-list1-item" + this.selectedItemList1);
      if (element) {
        element.scrollIntoView({block: "nearest", inline: "nearest"});
      }
    }
  }

  onMoveDown() {
    if (this.selectedItemList1 + 1 < this.mapToItems.length) {
      //get the mapped value that we are moving
      const mappedFrom = this.mappedItems[this.selectedItemList1];
      //get the value of the slot we are moving to
      const mappedTo = this.mappedItems[this.selectedItemList1 + 1];
      //swap the values
      this.mappedItems[this.selectedItemList1 + 1] = mappedFrom;
      this.mappedItems[this.selectedItemList1] = mappedTo;
      //move the selection down one
      this.selectedItemList1 = this.selectedItemList1 + 1;
      //set focus
      const element = document.getElementById(this.id + "-list1-item" + this.selectedItemList1);
      if (element) {
        element.scrollIntoView({block: "nearest", inline: "nearest"});
      }
    }
  }

  // static deepCopy<T>(source: T): T {
  //   return Array.isArray(source)
  //   ? source.map(item => this.deepCopy(item))
  //   : source instanceof Date
  //   ? new Date(source.getTime())
  //   : source && typeof source === 'object'
  //   ? Object.getOwnPropertyNames(source).reduce((o, prop) => {
  //      Object.defineProperty(o, prop, Object.getOwnPropertyDescriptor(source, prop));
  //      o[prop] = this.deepCopy(source[prop]);
  //      return o;
  //      }, Object.create(Object.getPrototypeOf(source)))
  //   : source as T;
  // }
}