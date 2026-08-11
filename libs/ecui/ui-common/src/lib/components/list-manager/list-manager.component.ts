import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { KeyboardEventKey } from '../common/keyboard';
import { FieldPath, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { FieldInfoBase } from '@hcworkspace/ecui/utils-common-model';

@Component({
  selector: 'list-manager',
  templateUrl: './list-manager.component.html',
  styleUrls: ['./list-manager.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [],
})
export class ListManagerComponent implements OnDestroy, OnInit {
  @Input() id: string = 'list-manager';
  @Input() listHeight: string;
  @Input() mapToItems: string[] = []; //e.g. the file's column headings
  @Input() mappedItems: object[] = []; //the available items the user mapped in the same index and order of mapToItems
  originalAvailableItems: object[] = []; //the items the user can choose from to assign to the mappedItems
  availableItems: object[] = [];

  @Input('availableItems') set setAvailableItems(availableItems: object[]) {
    if (availableItems) {
      this.originalAvailableItems = [...availableItems];
      this.availableItems = availableItems;
    }
  }
  @Input() keyPath = FieldPath.nameof<FieldInfoBase>('fieldName');
  @Input() textPath = FieldPath.nameof<FieldInfoBase>('fieldDisplayName');

  @Input() mapToListLabel = ''; //the label above the left side of the left list
  @Input() mappedLabel = ''; //the label above the right side of the left list
  @Input() availableListLabel = ''; //the label above the right list

  @Output() close = new EventEmitter<object[]>();
  @Output() validateMappedItems = new EventEmitter<object[]>();

  private translationLanguageChanged: TranslationLanguageChanged;

  assignText = '';
  removeText = '';
  moveUpText = '';
  moveDownText = '';

  emptyItem = {};

  selectedItemList1: number = 0;
  selectedItemList2: number = 0;

  constructor(public translation: TranslocoService) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.loadTranslations();
  }

  loadTranslations() {
    this.assignText = this.translation.translate('listManager.assign');
    this.removeText = this.translation.translate('listManager.remove');
    this.moveUpText = this.translation.translate('listManager.moveUp');
    this.moveDownText = this.translation.translate('listManager.moveDown');
  }

  languageChanged() {
    this.loadTranslations();
  }

  ngOnInit() {
    this.emptyItem[this.keyPath] = '';
    this.emptyItem[this.textPath] = '';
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
        var element = document.getElementById(this.id + '-list1');
        if (element) {
          element.focus();
        }
        break;

      case '2': //set focus to list 2
        var element = document.getElementById(this.id + '-list2');
        if (element) {
          element.focus();
        }
        break;
    }
  }

  onKeyDownList1(event: KeyboardEvent) {
    let processed = true;
    let select: number;

    switch (event.key) {
      case '2': //set focus to list 2
        const element = document.getElementById(this.id + '-list2');
        if (element) {
          element.focus();
        }
        break;

      case KeyboardEventKey.Enter:
      case 'a':
        if (this.selectedItemList1 < this.mappedItems.length && this.selectedItemList2 < this.availableItems.length) {
          this.onAssign();
        }
        break;

      case KeyboardEventKey.ArrowDown:
        if (event.ctrlKey) {
          this.onMoveDown();
        } else if (this.selectedItemList1 + 1 < this.mapToItems.length) {
          this.selectedItemList1 = this.selectedItemList1 + 1;
          select = this.selectedItemList1;
        }
        break;

      case KeyboardEventKey.ArrowUp:
        if (event.ctrlKey) {
          this.onMoveUp();
        } else if (this.selectedItemList1 - 1 >= 0) {
          this.selectedItemList1 = this.selectedItemList1 - 1;
          select = this.selectedItemList1;
        }
        break;

      case KeyboardEventKey.Delete:
        this.onRemove();
        break;

      default:
        processed = false;
        break;
    }

    if (select !== undefined) {
      const element = document.getElementById(this.id + '-list1-item' + select);
      if (element) {
        element.scrollIntoView({ block: 'nearest', inline: 'nearest' });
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
        const element = document.getElementById(this.id + '-list1');
        if (element) {
          element.focus();
        }
        break;

      case KeyboardEventKey.Enter:
      case 'a':
        this.onAssign();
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
      const element = document.getElementById(this.id + '-list2-item' + select);
      if (element) {
        element.scrollIntoView({ block: 'nearest', inline: 'nearest' });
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
      // automatically move down one row on dblclick assign
      if (this.selectedItemList1 + 1 < this.mapToItems.length) {
        this.selectedItemList1 = this.selectedItemList1 + 1;
        const element = document.getElementById(this.id + '-list1-item' + this.selectedItemList1);
        if (element) {
          element.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
      }
    }
  }

  reloadDisplayAvailableItems() {
    if (this.mappedItems.length > 0) {
      let uniqueValues = this.originalAvailableItems.filter(
        (orig) => this.mappedItems.find((mi) => mi && mi[this.keyPath] === orig[this.keyPath]) == undefined
      );
      this.availableItems = uniqueValues;
    }
  }

  onAssign() {
    if (
      this.mapToItems.length > 0 &&
      this.selectedItemList1 != undefined &&
      this.selectedItemList2 != undefined &&
      this.selectedItemList2 < this.availableItems.length
    ) {
      this.mappedItems[this.selectedItemList1] = this.availableItems[this.selectedItemList2];
      if (this.validateMappedItems) {
        this.validateMappedItems.emit(this.mappedItems);
      }

      this.reloadDisplayAvailableItems();
    }
  }

  onRemove() {
    this.mappedItems[this.selectedItemList1] = this.emptyItem;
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
      const element = document.getElementById(this.id + '-list1-item' + this.selectedItemList1);
      if (element) {
        element.scrollIntoView({ block: 'nearest', inline: 'nearest' });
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
      const element = document.getElementById(this.id + '-list1-item' + this.selectedItemList1);
      if (element) {
        element.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    }
  }
}
