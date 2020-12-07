import { Catalog } from "@hcworkspace/data-models/estimate-models";

export interface CreateJobItemModel {
  estimateId: string;
  picklistId: string;
  itemName: string;
  laborHours?: number;
  unitPrice?: number;
  size: string;
  shortDescription: string;
  fittingEntryId?: string;
  luckinsManufacturerName?: string;
  catalogueNumber: string;
  catalog?: Catalog;
  product?: string;
  pricePerUnit?: string;
  installType?: string;
  materialName?: string;
}
