import { WbsItem } from './WbsItem';
import { WbsType } from './WbsType';

export class WbsItemAndWbsType {
  wbsItem: WbsItem | undefined;
  wbsType: WbsType | undefined;

  constructor(wbsType: WbsType | undefined, wbsItem: WbsItem | undefined) {
    this.wbsItem = wbsItem;
    this.wbsType = wbsType;
  }
}
