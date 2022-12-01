export interface EstimateLineItemPriceUpdate {
  itemId: string;
  sizeString: string;
  labor?: number;
  unitPrice?: number;
  priceLaborUnitDisplayValue?: string;
  catalog: string;
}
