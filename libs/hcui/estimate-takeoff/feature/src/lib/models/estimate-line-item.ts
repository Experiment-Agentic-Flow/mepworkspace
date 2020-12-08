export interface EstimateLineItem {
  id: string;
  estimateId: string;
  itemId: string;
  catalogueNumber?: string;
  itemName: string;
  discountMultiplier: number;
  labor: number;
  laborTotal: number;
  laborUnits: string;
  netPrice: number;
  pricePerUnit: string;
  quantity: number;
  sizeId?: string;
  unitLabor: string;
  unitPrice: number;
}
