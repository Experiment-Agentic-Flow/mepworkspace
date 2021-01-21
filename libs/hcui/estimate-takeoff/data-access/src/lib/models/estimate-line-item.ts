import { WbsNode } from './../../../../../wbs/data-access/src/lib/models/wbs-node.model';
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
  material: string;
  netPrice: number;
  priceLaborUnit: string;
  priceTotal: number;
  size: string; // used for size property from a Content Source
  sizes: string[]; // used to store size1, size2, size3
  unitPrice: number;
  quantity: number;
  wbsNodes: WbsNode[];
}
