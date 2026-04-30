import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { LaborOrigin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { AssemblyType } from './assembly-type.enum';
import { CalculationBaseType } from './calculation-base-type.enum';
import { ContentItemSize } from './content-item-size.model';
import { ItemMeasureType } from './item-measure-type.enum';
import { AssemblyCategory } from './assembly-category.enum';

export interface ContentItem<T = any> {
  assemblyType?: AssemblyType;
  assemblyCategory?: AssemblyCategory; 
  designationKey?: string;
  catalogNumber: string;
  children?: ContentItem[];
  assemblyItemFrequency?: number;
  assemblyItemCalculationBase?: CalculationBaseType;
  itemType?: string;
  installationType?: string;
  material?: string;
  color?: string;
  finish?: string;
  laborHours: number;
  manufacturerName: string;
  materialName?: string;
  measureType: ItemMeasureType;
  priceQuantity: number;
  laborQuantity: number;
  size: string;
  availableSizes?: ContentItemSize[];
  unitPrice: number;
  priceOrigin?: PriceOrigin;
  netPrice?: number;
  discountMultiplier?: number;
  quantity?: number;
  totalQuantity?: number;
  laborValues?: {};
  laborOrigin?: LaborOrigin;
  laborType?: LaborUnits;

  // Added nested properties with the aim to deprecate the flat structure above
  itemId: string;
  catalog: string;
  itemDescription: string;
  itemProps?: T;
}
