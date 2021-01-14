import { Catalog } from '@hcworkspace/data-models/estimate-models';

export interface EstimateLineItem {
  id: string;
  catalog: Catalog;
  catalogNumber?: string;
  itemDescription: string;
  discountMultiplier: number;
  estimateId: string;
  itemId: string;
  itemType: string;
  labor: number;
  laborTotal: number;
  manufacturer: string;
  netPrice: number;
  priceLaborUnit: string;
  priceTotal: number;
  sizes: string[];
  unitPrice: number;
  quantity: number;
}
