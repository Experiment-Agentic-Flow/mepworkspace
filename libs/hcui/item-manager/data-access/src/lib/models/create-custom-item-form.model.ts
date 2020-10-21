export interface CreateCustomItemFormModel {
  itemListId: string
  description: string,
  price: number,
  pricePer: string,
  labor: number
  quantityPerUnit: number
  sizeOne: string,
  sizeTwo: string,
  sizeThree: string,
  sizes: []
  selectedSize: string;
  material: string,
  itemType: string,
  manufacturer: string,
  quantityIs: QuantityIs
}

export enum QuantityIs {
  CountBased,
  LengthBased
}

export type QuantityType = {
  value: QuantityIs,
  localizedLabelKey: string
};
