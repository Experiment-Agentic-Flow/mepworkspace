import { Catalog } from "./catalog";

export interface TakeoffPartView {
  fittingEntryId: string;
  itemName: string;
  shortDescription: string;
  materialName: string;
  installType: string;
  type: string;
  sizes: string[];
  product: string;
  drawingName: string;
  itemType: string;
  manufacturerName: string;
  catalog: Catalog;
  catalogueNumber: string;
  pricePerUnit: string;
}
