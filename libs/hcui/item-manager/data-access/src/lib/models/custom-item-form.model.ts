import { QuantityIs } from '@hcworkspace/hcui/item-manager/model';

export interface CustomItemFormModel {
  id?: string;
  parentId: string;
  description: string;
  catalogNumber: string;
  price: number;
  priceQuantity: number;
  pricePer: string;
  labor: number;
  laborQuantity: number;
  sizeOne: string;
  sizeTwo: string;
  sizeThree: string;
  sizes: string[];
  material: string;
  itemType: string;
  manufacturer: string;
  quantityIs: QuantityIs;
}

export type QuantityType = {
  value: QuantityIs;
  localizedLabelKey: string;
};
