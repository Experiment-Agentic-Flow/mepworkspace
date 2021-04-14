import { ItemMeasureType } from '../content/item-measure-type.enum';
import { WbsMetadata } from '../wbs/wbs-metadata';
import { Catalog } from '../catalog';

export interface EstimateLineItem {
  id: string;
  catalog: Catalog;
  catalogNumber?: string;
  children?: EstimateLineItem[];
  itemDescription: string;
  discountMultiplier: number;
  drawingId?: string;
  drawingName?: string;
  estimateId: string;
  isAssembly: boolean;
  itemId: string;
  itemType: string;
  labor: number;
  laborTotal: number;
  manufacturer: string;
  material: string;
  measureType?: ItemMeasureType;
  netPrice: number;
  priceLaborUnit: number;
  priceLaborUnitDisplayValue: string;
  priceTotal: number;
  sizeString: string; // used for size property from a Content Source
  sizes: string[]; // used to store size1, size2, size3
  supplier?: string;
  unitPrice: number;
  quantity: number;
  wbsMetadata: Record<string, WbsMetadata>;
  workBreakdown1?: string;
}
