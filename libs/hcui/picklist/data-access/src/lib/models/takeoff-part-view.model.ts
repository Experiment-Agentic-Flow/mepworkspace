import { Catalog } from "@hcworkspace/data-models/estimate-models";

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
