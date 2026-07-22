import { ChipItem } from './chip-config';

export class ChipSelection {
  addedToSelected: string[]; // the set of ids that became selected on a click
  addedToDeselected: string[]; // the set of ids that became deselected on a click
  selected: string[]; // the set of ids that are currently selected after a click
  deselected: string[]; // the set of ids that are currently deselected after a click
}

// Unit tested by chip-panel
export class ChipSelectionLogic {
  multiple = false;

  //Click to select a a chip, and click again to deselect it; shift-click to select multiple. Doesn't support control-click.
  chipClicked(chipId: string, shiftKey: boolean, items: ChipItem[]): ChipSelection {
    const selection = new ChipSelection();

    if (!this.multiple) {
      const current = items.find((i) => i.isSelected);
      if (current && current.id !== chipId) {
        current.deselect();
        selection.addedToDeselected = [current.id];
      }

      if (!current || current.id !== chipId) {
        const item = items.mustFind((i) => i.id === chipId);
        item.select();
        selection.addedToSelected = [item.id];
      }
      return selection;
    }

    let item: ChipItem;
    if (!shiftKey) {
      item = items.mustFind((i) => i.id === chipId);
      if (item.isSelected) {
        item.deselect();
        selection.addedToDeselected = [item.id];
      } else {
        item.select();
        selection.addedToSelected = [item.id];
      }

      selection.selected = [];
      selection.deselected = [];

      items.forEach((i) => {
        if (i.isSelected) {
          selection.selected.push(i.id);
        } else {
          selection.deselected.push(i.id);
        }
      });

      return selection;
    }

    let first = -1;
    for (let i = 0; i < items.length; i++) {
      if (items[i].isSelected) {
        first = i;
        break;
      }
    }

    item = items.mustFind((i) => i.id === chipId);
    if (first === -1) {
      item.select();
      selection.selected = [item.id];
    } else {
      let last = items.indexOf(item);
      if (first > last) {
        const tmp = first;
        first = last;
        last = tmp;
      }

      selection.selected = [];
      for (let i = first; i <= last; i++) {
        items[i].select();
        selection.selected.push(items[i].id);
      }
    }

    selection.selected = [];
    selection.deselected = [];

    items.forEach((i) => {
      if (i.isSelected) {
        selection.selected.push(i.id);
      } else {
        selection.deselected.push(i.id);
      }
    });

    return selection;
  }
}
