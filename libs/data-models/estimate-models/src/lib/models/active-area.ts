import { AreaType } from "../../../../../hcui/item-manager/data-access/src/lib/models/area-type";

export interface ActiveArea {
  id: string;
  isItemList: boolean;
  type: AreaType;
}
