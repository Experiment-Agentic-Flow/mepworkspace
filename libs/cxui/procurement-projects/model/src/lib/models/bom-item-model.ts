export interface BomItemModel {
  bomId: string;
  itemId: string;
  catalog: string;
  manufacturer: string;
  catalogNumber: string;
  itemDescription: string;
  itemType: string;
  estimatePrice: number;
  uom: number;
  supplier: string;
  supplierPrice: number;
  lastUpdatedDate: Date;
  sizeString: string;
  requiredQuantity: number;
  orderedQuantity: number;
  outstandingQuantity: number;
  order: string;
}
