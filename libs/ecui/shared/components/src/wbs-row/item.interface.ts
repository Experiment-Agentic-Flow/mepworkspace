import { WbsItem } from './wbs-hierarchy.interface';

export interface Item {
  id: string;
  description: string;
  assignWbsItemByWbsTypeCode: (wbsTypeCode: string, wbsItem: WbsItem) => void;
  getWbsItemByWbsTypeCode: (wbsTypeCode: string) => WbsItem;
  hasWbsItemByWbsTypeCode: (wbsTypeCode: string) => boolean;
}
