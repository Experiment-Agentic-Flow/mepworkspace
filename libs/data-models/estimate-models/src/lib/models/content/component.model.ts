import { ItemMeasureType } from './item-measure-type.enum';

export interface Component {
  catalogNumber?: string;
  color?: string;
  description: string;
  finish?: string;
  installationType?: string;
  itemId: string;
  itemType: string;
  labor?: {
    laborHours: number;
    laborQuantity: number;
  };
  manufacturerName?: string;
  material?: string;
  measureType: ItemMeasureType;
  pricing?: {
    unitPrice: number;
    priceQuantity: number;
  };
  size?: string;
}
