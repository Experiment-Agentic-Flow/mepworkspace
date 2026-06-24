import { WbsItem } from './WbsItem';

export class WbsItemAndFieldName {
  wbsItem: WbsItem | undefined;
  fieldName: string;

  constructor(wbsItem: WbsItem | undefined, fieldName: string) {
    this.wbsItem = wbsItem;
    this.fieldName = fieldName;
  }
}
