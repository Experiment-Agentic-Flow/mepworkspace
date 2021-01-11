import { Catalog } from '@hcworkspace/data-models/estimate-models';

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
  catalog: Catalog;




  //TODO: remove the model from feature lib, check additional properties
}
