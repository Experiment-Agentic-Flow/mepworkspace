import { PriceOrigin } from './price-origin.enum';
import { AssemblyType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { Origin } from '@hcworkspace/hcui/estimate-takeoff/model';
import { WbsMetadata } from '@hcworkspace/hcui/wbs/model';

export interface EstimateLineItem {
  annotationGroupId?: string;
  //this property is used to determine whether the item is a main or sub item
  annotationId?: string;
  assemblyItemFrequency?: number;
  assemblyItemQuantity?: number;
  assemblyCount?: number;
  assemblyLength?: number;
  assemblyType?: AssemblyType;
  attachments?: number;
  catalog: Catalog;
  catalogNumber?: string;
  children?: EstimateLineItem[];
  discountMultiplier: number;
  drawingId?: string;
  drawingName?: string;
  estimateId: string;
  id: string;
  isAssembly: boolean;
  isAutomaticFitting?: boolean;
  itemDescription: string;
  itemId: string;
  itemType: string;
  labor: number;
  laborTotal: number;
  manufacturer: string;
  material: string;
  measureType?: ItemMeasureType;
  netPrice: number;
  origin: Origin;
  priceLaborUnit: number;
  priceLaborUnitDisplayValue: string;
  priceQuantity: number;
  laborQuantity: number;
  priceOrigin?: PriceOrigin;
  priceTotal: number;
  quantity: number;
  sizeString: string; // used for size property from a Content Source
  sizes: string[]; // used to store size1, size2, size3
  supplier?: string;
  unitPrice: number;
  wbsMetadata: Record<string, WbsMetadata>;
  workBreakdown1?: string;
  workBreakdown2?: string;
  workBreakdown3?: string;
  workBreakdown4?: string;
}
