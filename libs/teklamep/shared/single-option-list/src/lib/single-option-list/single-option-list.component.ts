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
    this.sortArrayAndRefreshSelectedIndex(value, this.sortByProperty, this.sortingCriteria);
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
    this.sortArrayAndRefreshSelectedIndex(this._objects, this.sortByProperty, this.sortingCriteria);
  }

  /**
   * Checks if given index is selected
   * @param index
   */
  isSelected(index): boolean {
    return index === this.selectedIndex ? true : false;
  }

  /**
   * Checks if given index is preselected
   * @param index
   */
  isPreselected(index): boolean {
    return this.preselectedIndex !== -1 && this.preselectedIndex === index ? true : false;
  }

  /**
   * Method called when an item from the list is selected
   * @param index Index of the selected item
   */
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

  /**
   * When a key that influences list's behavior is pressed
   * @param event KeyboardEvent
   */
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

  /**
   * Method called when the list loses focus
   * @param event any
   */
  onFocusLost(event: any) {
    this.preselectedIndex = -1;
    if (this.selectedIndex !== -1) {
      this.preselectedIndex = this.selectedIndex;
    }
  }

  /**
   * Sorts the elements of a given array by a specific property and criteria, also refreshing the this.selectedIndex accordingly
   * (in consideration to the this.objects array)
   * @param array The array that want to be sorted (in place)
   * @param byProperty The property that should be taken into consideration when sorting
   * @param criteria Sorting criteria (ex: ascending, descending)
   */
  private sortArrayAndRefreshSelectedIndex(array: [], byProperty: string, criteria: SortingCriteria) {
    if (!array?.length) return;

    if (this._objects) {
      const valueToSelect = this.getValueToSelect(array);
      this.onSelect(this.selectedIndex);
      this.sortArray(array, byProperty, criteria);
      this.onSelect(array.indexOf(valueToSelect));
    } else {
      this.sortArray(array, byProperty, criteria);
    }
  }

  /**
   * Sorts the elements of a given array by a specific property and criteria
   * @param array The array that want to be sorted (in place)
   * @param byProperty The property that should be taken into consideration when sorting
   * @param criteria Sorting criteria (ex: ascending, descending)
   */
  private sortArray(array: [], byProperty: string, criteria: SortingCriteria) {
    if (!array?.length) return;

    const criteriaNumber = criteria === SortingCriteria.Ascending ? 1 : -1;
    array.sort(function(first: any, second: any): number {
      const result = String(first[byProperty]).toLowerCase() < String(second[byProperty]).toLowerCase() ? -1 : 1;
      return result * criteriaNumber;
    });
  }

  /**
   * Returns the value of the element that should be selected after sorting the array, in consideration to the currently selected element value
   * @param array array that will be sorted
   * @returns value that should be selected after the sorting (as never)
   */
  private getValueToSelect(array: []): never {
    let valueToSelect: never;
    const arraySize = array.length;
    const objectsSize = this._objects.length;

    // Special case when adding or editing an element
    const listElementChanged = objectsSize === arraySize || objectsSize + 1 === arraySize;
    if (listElementChanged) {
      const arrayStr = this.stringifyArray(array, this.properties);
      const objectsStr = this.stringifyArray(this._objects, this.properties);
      const difference = arrayStr.filter(x => !objectsStr.includes(x));
      if (difference.length === 1) {
        valueToSelect = array[arrayStr.indexOf(difference[0])];
      }
    }

    if (!valueToSelect) {
      valueToSelect = this._objects[this.selectedIndex];
    }

    return valueToSelect;
  }

  /**
   * Stringifies elements of an array, returning an array of strings
   * @param array The array that should be stringified
   * @param properties Properties of array elements that should be stringified
   * @returns An array of strings
   */
  private stringifyArray(array: [], properties: string[]): string[] {
    if (!array?.length || !properties) return [];

    const arrayStr = [];
    array.forEach(element => {
      let elementStr = '';
      properties.forEach(property => {
        elementStr += element[property];
      });
      arrayStr.push(elementStr);
    });
    return arrayStr;
  }
}
