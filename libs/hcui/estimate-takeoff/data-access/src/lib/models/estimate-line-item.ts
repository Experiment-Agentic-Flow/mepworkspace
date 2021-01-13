import { Catalog } from '@hcworkspace/data-models/estimate-models';

export interface EstimateLineItem {
  catalog: Catalog;
  catalogNumber?: string;
  description: string;
  discountMultiplier: number;
  estimateId: string;
  id: string;
  itemId: string;
  itemName: string;
  itemType: string;
  labor: number;
  laborTotal: number;
  manufacturer: string;
  netPrice: number;
  pricePerUnit: string;
  priceLaborUnit: string;
  priceTotal: number;
  sizes: string[];
  sizeId?: string;
  unitPrice: number;
  quantity: number;
}
