export interface BomLineModel {
  bomId: string;
  itemId: string;
  catalog: string;
  manufacturerName: string;
  catalogNumber: string;
  itemDescription: string;
  itemType: string;
  sourcePrice: number;
  priceQuantity: number;
  requiredQuantity: number;
  lastUpdatedDate: Date;
}
