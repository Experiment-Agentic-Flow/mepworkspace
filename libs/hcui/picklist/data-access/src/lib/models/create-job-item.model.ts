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
}
