import { ItemMeasureType } from './item-measure-type.enum';

export interface Component {
  catalogNumber: string | undefined;
  description: string;
  itemId: string;
  itemType: string;
  labor:
    | {
        laborHours: number;
        laborQuantity: number;
      }
    | undefined;
  manufacturerName: string | undefined;
  material?: string;
  measureType: ItemMeasureType;
  pricing:
    | {
        unitPrice: number;
        priceQuantity: number;
      }
    | undefined;
  size: string | undefined;
}
