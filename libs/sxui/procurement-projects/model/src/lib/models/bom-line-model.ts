export interface BomLineModel {
  id: string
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
