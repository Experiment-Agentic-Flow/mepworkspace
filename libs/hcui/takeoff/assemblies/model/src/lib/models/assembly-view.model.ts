import { AssemblyCategory, AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { WbsMetadata } from '@hcworkspace/hcui/wbs/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { AssemblyProperties, ComponentProperties, LaborOrigin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';

export interface AssemblyView {
  header: AssemblyViewHeader;
  components: AssemblyViewComponent[];
}

export interface AssemblyViewHeader {
  id: string;
  estimateId: string;
  itemId: string;
  catalog: string;
  itemDescription: string;
  assemblyType: AssemblyType;
  assemblyCategory: AssemblyCategory;
  measureType: ItemMeasureType;
  count?: number;
  length?: number;
  annotationGroupId?: string;
  wbsMetadata?: Record<string, WbsMetadata>;
  workBreakdown1?: string;
  workBreakdown2?: string;
  workBreakdown3?: string;
  workBreakdown4?: string;
  workBreakdown5?: string;
  workBreakdown6?: string;
}

export interface AssemblyViewComponent {
  id: string;
  catalog: string;
  catalogNumber?: string;
  itemDescription: string;
  itemId: string;
  itemType: string;
  measureType: ItemMeasureType;
  quantity: number;
  sizeString?: string;
  unitPrice: number;
  netPrice: number;
  discountMultiplier: number;
  priceQuantity: number;
  labor: number;
  laborQuantity: number;
  laborValues?: Record<string, number>;
  manufacturer?: string;
  calculationBase?: string;
  itemFrequency?: number;
  itemQuantity?: number;
  installationType?: string;
  material?: string;
  color?: string;
  finish?: string;
  upc?: string;
  tsi?: string;
  priceOrigin?: PriceOrigin;
  laborOrigin?: LaborOrigin;
  laborType?: LaborUnits;
}
