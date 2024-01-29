export interface EstimateLineItemPriceUpdate {
  itemId: string;
  sizeString: string;
  labor?: number;
  unitPrice?: number;
  priceLaborUnit?: number;
  catalog: string;
}
