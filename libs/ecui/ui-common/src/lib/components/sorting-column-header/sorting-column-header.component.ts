import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
//TODO: import should be start with '@hcworkspace/ecui/'
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { NgClass } from '@angular/common';
import { ClickOnEnterOrSpaceDirective } from '@hcworkspace/ecui/utils-common';
import { SortingColumnHeadersLogic } from './sorting-column-headers-logic';

// Copied from oldtwine
@Component({
  selector: 'sorting-column-header',
  templateUrl: './sorting-column-header.component.html',
  styleUrls: ['./sorting-column-header.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ClickOnEnterOrSpaceDirective, NgClass],
})
export class SortingColumnHeaderComponent<T extends object> {
  @Input() id: string;
  @Input() label: string;
  @Input() accessKey = '';
  @Input() fieldName: string;
  @Input() dataType = DataType.String;
  @Input() descending = false;
  @Input() align = 'left';
  @Input() columnHeadersLogic: SortingColumnHeadersLogic<T>;
  @Output() onSortBy = new EventEmitter<string>();
  @Output() onFocusEvent = new EventEmitter<string>();
  @Output() onFocusOutEvent = new EventEmitter<string>();
  @Input() backgroundColor: string;
  @Input() isCssMedium = false;
  @Input() notSortable = false; // allow columns to not support sorting if that makes sense

  get getBackgroundColor() {
    if (this.backgroundColor) {
      return this.backgroundColor;
    } else {
      return 'white';
    }
  }

  get showSortArrow(): boolean {
    return !this.notSortable && this.columnHeadersLogic.rowsHaveBeenSet && this.sortLevel === 0;
  }

  get sortLevel(): number {
    const foundElem = this.columnHeadersLogic.sortInfos.find((si) => si.fieldName === this.fieldName);
    const ix = this.columnHeadersLogic.sortInfos.indexOf(foundElem);
    return ix;
  }

  get sortingDescending(): boolean {
    const sortLevel = this.sortLevel;
    let descending = false;
    if (sortLevel >= 0 && sortLevel < this.columnHeadersLogic.sortInfos.length) {
      descending = this.columnHeadersLogic.sortInfos[sortLevel].descending;
    }

    return descending;
  }

  applySort() {
    this.columnHeadersLogic.addSort(this.fieldName, this.dataType);
    if (this.onSortBy) {
      this.onSortBy.emit(this.fieldName);
    }
  }

  onClick(event: Event) {
    event.stopPropagation();
    if (!this.notSortable) {
      this.applySort();
    }
  }

  onFocus() {
    if (this.onFocusEvent) {
      this.onFocusEvent.emit(this.id);
    }
  }

  onFocusOut() {
    if (this.onFocusOutEvent) {
      this.onFocusOutEvent.emit(this.id);
    }
  }
}
