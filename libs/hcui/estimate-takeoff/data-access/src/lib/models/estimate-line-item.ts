export interface EstimateLineItem {
  id: string;
  estimateId: string;
  itemId: string;
  catalogueNumber?: string;
  itemName: string;
  discountMultiplier: number;
  labor: number;
  laborTotal: number;
  priceLaborUnit: string;
  netPrice: number;
  pricePerUnit: string;
  quantity: number;
  sizeId?: string;
  unitPrice: number;




  //TODO: remove the model from feature lib
}
