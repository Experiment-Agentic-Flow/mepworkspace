import { ItemRow } from '../../../item-row';

export class Expanded {
  itemRow: ItemRow = undefined;
  //scrollY: number = 0;
  lastTabIndex: number = 0;

  get isExpanded(): boolean {
    return this.itemRow != undefined;
  }
}
