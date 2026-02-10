import { LaborData } from "./labor-data.model";
import { PricingData } from "./pricing-data.model";

export interface LengthCountAssemblyComponent {
  componentId?: string;
  source: string;
  sourceId?: string; // TODO HON-27770 - Refactor data model to clarify what fields are actually available
  componentName: string;
  calculationType: string;
  catalogNumber: string;
  catalog: string;
  componentGroup: string;
  frequency: number;
  labor: LaborData;
  manufacturerName: string;
  material: string;
  color: string;
  finish: string;
  measureType: string;
  pricing: PricingData;
  productClass: string;
  productLine: string;
  productName: string;
  productType: string;
  installationType: string;
  quantity: number;
  isQuotedItem?: boolean;
  upc?: string;
  tsi?: string;
}
