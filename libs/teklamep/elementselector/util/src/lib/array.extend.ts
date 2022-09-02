/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SelectableItem } from './selectable-item';

declare global {
  /**
   * Array
   * @template T generic
   */
  interface Array<T> {
    addSelectableItem(value: SelectableItem): void;
    sortSelectableItem(): Array<SelectableItem>;
  }
}

/**
 * Add in array of SelectableItem another SelectableItem
 */
Array.prototype.addSelectableItem = function (this: Array<SelectableItem>, value: SelectableItem): void {
  if (!value) {
    return;
  }
  let validObjectToAdd = true;
  this.forEach((item) => {
    if (item.value === value.value) {
      validObjectToAdd = false;
    }
  });
  if (validObjectToAdd) {
    this.push(value);
  }
};

/**
 * Sort array of SelectableItem
 */
Array.prototype.sortSelectableItem = function (): Array<SelectableItem> {
  return this.sort((a: SelectableItem, b: SelectableItem) => {
    if (a.measureUnit === b.measureUnit) {
      return sortSameTypeItems(a, b);
    }
    return a.measureUnit < b.measureUnit ? -1 : 1;
  });
};

/**
 * Sorts same type items
 * @param a selectableItem
 * @param b selectableItem
 * @returns same type items
 */
function sortSameTypeItems(a: SelectableItem, b: SelectableItem): number {
  let firstValue = a.sortingValue ? a.sortingValue : a.value;
  let secondValue = b.sortingValue ? b.sortingValue : b.value;

  if (isNaN(+firstValue) === false && isNaN(+secondValue) === false) {
    return +firstValue - +secondValue;
  } else {
    firstValue = firstValue ? firstValue.toString().toLowerCase() : firstValue;
    secondValue = secondValue ? secondValue.toString().toLowerCase() : secondValue;

    return firstValue < secondValue ? -1 : firstValue > secondValue ? 1 : 0;
  }
}

export {};
