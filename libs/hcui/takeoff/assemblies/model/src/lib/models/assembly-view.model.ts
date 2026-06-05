import { AssemblyCategory, AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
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
  description: string;
  assemblyType: AssemblyType;
  assemblyCategory?: AssemblyCategory;
  measureType: ItemMeasureType;
  count?: number;
  length?: number;
  annotationGroupId?: string;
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
  assemblyProperties?: AssemblyProperties;
  componentProperties?: ComponentProperties;
  priceOrigin?: PriceOrigin;
  laborOrigin?: LaborOrigin;
  laborType?: LaborUnits;
}