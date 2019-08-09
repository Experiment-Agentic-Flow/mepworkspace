/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SelectableItem } from './selectable-item';

declare global {
  interface Array<T> {
    addSelectableItem(value: SelectableItem): void;
    sortSelectableItem(): Array<SelectableItem>;
  }
}

Array.prototype.addSelectableItem = function(
  this: Array<SelectableItem>,
  value: SelectableItem
): void {
  let validObjectToAdd = true;
  this.forEach(item => {
    if (item.value === value.value) {
      validObjectToAdd = false;
    }
    return;
  });
  if (validObjectToAdd) {
    this.push(value);
  }
};

Array.prototype.sortSelectableItem = function(): Array<SelectableItem> {
  const selectableItems = this.sort((a: SelectableItem, b: SelectableItem) => {
    if (a.measureUnit === b.measureUnit) {
      return sortSameTypeItems(a, b);
    }
    return a.measureUnit < b.measureUnit ? -1 : 1;
  });
  return selectableItems;
};

function sortSameTypeItems(a: SelectableItem, b: SelectableItem): number {
  const firstValue = a.sortingValue ? a.sortingValue : a.value;
  const secondValue = b.sortingValue ? b.sortingValue : b.value;

  if (isNaN(+firstValue) === false && isNaN(+secondValue) === false) {
    return +firstValue - +secondValue;
  } else {
    return firstValue < secondValue ? -1 : firstValue > secondValue ? 1 : 0;
  }
}

export {};
