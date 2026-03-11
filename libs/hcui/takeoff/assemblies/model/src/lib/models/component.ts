import { ItemMeasureType } from "@hcworkspace/data-models/estimate-models";
import { LaborOrigin, Origin, PriceOrigin } from "@hcworkspace/takeoff/estimate/model";
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

/**
 * Component definition
 */
export interface ComponentDefinition {
  catalog: string;
  catalogNumber?: string;
  color?: string;
  discountMultiplier?: number;
  finish?: string;
  installationType?: string;
  itemDescription: string;
  itemId: string;
  itemType?: string;
  labor: number;
  laborOrigin?: LaborOrigin;
  laborQuantity: number;
  laborType?: LaborUnits;
  laborValues?: Record<string, number>;
  manufacturer?: string;
  material?: string;
  measureType?: ItemMeasureType;
  netPrice: number;
  origin: Origin;
  priceOrigin?: PriceOrigin;
  priceQuantity: number;
  sizes?: string[];
  sizeString?: string;
  unitPrice: number;
  upc?: string;
  tsi?: string;
}
