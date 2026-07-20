import { CostItem } from './cost-item.interface';
import { WbsItem } from './wbs-type.interface';

export interface Item {
  id: string;
  code: string;
  formulaId: string;
  takeoffUnit: string;
  keyQuantityType: string;
  description: string;
  memo: string;
  imageId: string;
  imageName: string;
  isTaxable: boolean;
  partNumber: string;
  costItemsByCode: { [costTypeCode: string]: CostItem };
  wbsItemsByCode: { [wbsTypeCode: string]: WbsItem };
}
