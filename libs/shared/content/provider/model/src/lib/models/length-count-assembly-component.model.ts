import { LaborData } from "./labor-data.model";
import { PricingData } from "./pricing-data.model";

export interface LengthCountAssemblyComponent {
  componentId?: string;
  source: string;
  sourceId?: string; // New Workbench Endpoint - remove componentId TODOSS
  componentName: string;
  calculationType: string;
  catalogNumber: string;
  catalog: string;
  componentGroup: string;
  frequency: number;
  labor: LaborData;
  manufacturerName: string;
  material: string;
  measureType: string;
  pricing: PricingData;
  productClass: string;
  productLine: string;
  productName: string;
  productType: string;
  quantity: number;
}
