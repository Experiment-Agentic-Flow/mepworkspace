import { QuantityIs } from "@hcworkspace/data-models/estimate-models";

export interface CustomItemFormModel {
  id?: string
  parentId: string
  description: string,
  catalogNumber: string,
  price: number,
  pricePer: string,
  labor: number
  sizeOne: string,
  sizeTwo: string,
  sizeThree: string,
  sizes: string[],
  material: string,
  itemType: string,
  manufacturer: string,
  quantityIs: QuantityIs
}

export type QuantityType = {
  value: QuantityIs,
  localizedLabelKey: string
};
