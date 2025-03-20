import { ItemMeasureType } from './item-measure-type.enum';

export interface Component {
  catalogNumber: string | undefined;
  color: string | undefined
  description: string;
  finish: string | undefined
  installationType: string | undefined
  itemId: string;
  itemType: string;
  labor:
    | {
        laborHours: number;
        laborQuantity: number;
      }
    | undefined;
  manufacturerName: string | undefined;
  material: string | undefined;
  measureType: ItemMeasureType;
  pricing:
    | {
        unitPrice: number;
        priceQuantity: number;
      }
    | undefined;
  size: string | undefined;
}
