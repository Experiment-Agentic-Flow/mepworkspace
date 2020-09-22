/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

export enum KEY {
  DOWN_ARROW = 'ArrowDown',
  UP_ARROW = 'ArrowUp',
  ENTER = 'Enter',
  TAB = 'Tab'
}

export enum SortingCriteria {
  Ascending = 'ascending',
  Descending = 'descending'
}

@Component({
  selector: 'hcworkspace-single-option-list',
  templateUrl: './single-option-list.component.html',
  styleUrls: ['./single-option-list.component.scss']
})
export class SingleOptionListComponent implements OnInit {
  @Input() label: string;
  @Input() properties: string[];
  @Input() allItemsDisabled = false;
  @Input() emptyListPlaceholder: string;
  @Input() sortByProperty: string;
  @Input() sortingCriteria = SortingCriteria.Ascending;

  @Output() selectedIndexChange: EventEmitter<number> = new EventEmitter<number>();

  selectedProperty: string[];
  preselectedIndex = -1;

  private _objects: [];
  private _selectedIndex: number;

  @Input() set objects(value: []) {
    this.sortArray(value, this.sortByProperty, this.sortingCriteria);
    this._objects = value;
  }
  get objects(): [] {
    return this._objects;
  }

  @Input() set selectedIndex(value: number) {
    this._selectedIndex = value;
    this.preselectedIndex = value;
  }
  get selectedIndex(): number {
    return this._selectedIndex;
  }

  constructor() {}

  ngOnInit() {
    this.sortArray(this._objects, this.sortByProperty, this.sortingCriteria);
  }

  isSelected(index): boolean {
    return index === this.selectedIndex ? true : false;
  }

  isPreselected(index): boolean {
    return this.preselectedIndex !== -1 && this.preselectedIndex === index ? true : false;
  }

  onSelect(index): void {
    if (this.selectedIndex === index) {
      this.selectedIndex = -1;
      this.preselectedIndex = -1;
      this.selectedIndexChange.emit(this.selectedIndex);
    } else {
      this.selectedIndex = index;
      this.preselectedIndex = index;
      this.selectedIndexChange.emit(this.selectedIndex);
    }
  }

  onKeyDown(event: KeyboardEvent) {
    switch (event.key) {
      case KEY.DOWN_ARROW:
        if (this.preselectedIndex < this.objects.length - 1) {
          this.preselectedIndex++;
        }
        break;
      case KEY.UP_ARROW:
        if (this.preselectedIndex > -1) {
          this.preselectedIndex--;
        }
        break;
      case KEY.ENTER:
        this.selectedIndex = this.preselectedIndex;
        this.selectedIndexChange.emit(this.selectedIndex);
        break;
      case KEY.TAB:
        {
          this.preselectedIndex = -1;
        }
        break;
      default:
        break;
    }
  }

  onFocusLost(event: any) {
    this.preselectedIndex = -1;
    if (this.selectedIndex !== -1) {
      this.preselectedIndex = this.selectedIndex;
    }
  }

  private sortArray(array: [], byProperty: string, criteria: SortingCriteria) {
    const criteriaNumber = criteria === SortingCriteria.Ascending ? 1 : -1;
    array.sort(function(first: any, second: any): number {
      const result = first[byProperty] < second[byProperty] ? -1 : 1;
      return result * criteriaNumber;
    });
  }
}
