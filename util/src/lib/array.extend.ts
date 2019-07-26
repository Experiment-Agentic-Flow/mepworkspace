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
    if (item.selectedItemValue === value.selectedItemValue)
      validObjectToAdd = false;
    return;
  });
  if (validObjectToAdd) {
    this.push(value);
  }
};

Array.prototype.sortSelectableItem = function(): Array<SelectableItem> {
  let selectableItems = this.sort((a: SelectableItem, b: SelectableItem) => {
    
    const firstValue = a.sortingValue ? a.sortingValue : a.selectedItemValue;
    const secondValue = b.sortingValue ? b.sortingValue : b.selectedItemValue;

    if (isNaN(+firstValue) === false && isNaN(+secondValue) === false) {
      return +firstValue - +secondValue;
    } else
      return firstValue < secondValue ? -1 : firstValue > secondValue ? 1 : 0;
  });
  return selectableItems;
};

export {};
