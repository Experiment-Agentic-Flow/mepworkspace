import {
  AssemblyCategory,
  AssemblyType,
  CalculationBaseType,
  Catalog,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import { WbsMetadata } from '@hcworkspace/hcui/wbs/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { PriceOrigin, LaborOrigin, Origin } from '@hcworkspace/takeoff/estimate/model';

export interface Metadata {
  customerId?: Date;
  createdDate: Date;
  deletedDate: Date;
  lastUpdatedDate: Date;
  schemaVersion: number;
}

export interface EstimateLineItem {
  annotationGroupId?: string;
  //this property is used to determine whether the item is a main or sub item
  annotationId?: string;
  annotationProperties?: AnnotationProperties;
  assemblyProperties?: AssemblyProperties;
  assemblyCount?: number;
  assemblyLength?: number;
  assemblyType?: AssemblyType;
  assemblyCategory?: AssemblyCategory; // used to store the assembly category
  attachments?: number;
  catalog: Catalog;
  catalogNumber?: string;
  children?: EstimateLineItem[];
  discountMultiplier: number;
  drawingId?: string;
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
  componentProperties?: ComponentProperties;
  netPrice: number;
  origin: Origin;
  priceQuantity: number;
  laborQuantity: number;
  laborValues: {};
  priceOrigin?: PriceOrigin;
  priceTotal: number;
  quantity: number;
  sizeString: string; // used for size property from a Content Source
  sizes: string[]; // used to store size1, size2, size3
  supplier?: string;
  unitPrice: number;
  metadata?: Metadata;
  wbsMetadata: Record<string, WbsMetadata>;
  workBreakdown1?: string;
  workBreakdown2?: string;
  workBreakdown3?: string;
  workBreakdown4?: string;
  workBreakdown5?: string;
  workBreakdown6?: string;
  laborOrigin?: LaborOrigin;
  laborType?: LaborUnits;
}

export interface AssemblyProperties {
  itemFrequency?: number; // how often
  itemQuantity?: number; // how many
  calculationBase?: CalculationBaseType; // base
}

export interface AnnotationProperties {
  annotationSourceName?: string;
}

export interface ComponentProperties {
  installationType?: string;
  material?: string;
  color?: string;
  finish?: string;
  upc?: string;
  tsi?: string;
}
