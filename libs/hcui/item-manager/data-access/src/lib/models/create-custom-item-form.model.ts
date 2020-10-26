export interface CreateCustomItemFormModel {
  description: string,
  price: number,
  pricePer: string,
  labor: number
  quantityPerUnit: number
  sizeOne: string,
  sizeTwo: string,
  sizeThree: string,
  material: string,
  itemType: string,
  manufacturer: string,
  quantityIs: QuantityIs
}

export interface CreateCustomItemModel {
  description: string,
  price: number,
  labor: number
  quantityPerUnit: number
  sizes: string[],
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
