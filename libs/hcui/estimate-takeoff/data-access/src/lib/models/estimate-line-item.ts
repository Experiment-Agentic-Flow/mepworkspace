import { Catalog } from '@hcworkspace/data-models/estimate-models';

export interface EstimateLineItem {
  catalog: Catalog;
  catalogueNumber?: string;
  discountMultiplier: number;
  estimateId: string;
  id: string;
  itemId: string;
  itemName: string;
  netPrice: number;
  labor: number;
  laborTotal: number;
  pricePerUnit: string;
  priceLaborUnit: string;
  sizeId?: string;
  unitPrice: number;
  quantity: number;
}
