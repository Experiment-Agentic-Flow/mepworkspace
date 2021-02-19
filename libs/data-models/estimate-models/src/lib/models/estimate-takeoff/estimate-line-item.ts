import { AssemblyItemDetails } from '@hcworkspace/data-models/estimate-models';
import { WbsMetadata } from '../wbs/wbs-metadata';
import { Catalog } from '../catalog';

export interface EstimateLineItem {
  id: string;
  assemblyItems?: AssemblyItemDetails[];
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
  priceLaborUnit: number;
  priceLaborUnitDisplayValue: string;
  priceTotal: number;
  sizeString: string; // used for size property from a Content Source
  sizes: string[]; // used to store size1, size2, size3
  unitPrice: number;
  quantity: number;
  wbsMetadata: Record<string, WbsMetadata>;
}
