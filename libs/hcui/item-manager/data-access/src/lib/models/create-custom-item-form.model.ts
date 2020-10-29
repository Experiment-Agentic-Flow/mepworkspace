export interface CreateCustomItemFormModel {
  parentId: string
  description: string,
  price: number,
  pricePer: string,
  labor: number
  sizeOne: string,
  sizeTwo: string,
  sizeThree: string,
  sizes: [],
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
