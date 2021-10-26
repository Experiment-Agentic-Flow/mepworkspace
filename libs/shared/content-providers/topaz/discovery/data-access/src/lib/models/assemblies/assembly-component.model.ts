import { DiscoveryAccubidData } from "./accubid-data.model";
import { DiscoveryTradeServiceData } from "./trade-service-data.model";

export interface DiscoveryAssemblyComponent {
  accubid?: DiscoveryAccubidData
  componentId: string;
  componentName: string;
  catalogNumber: string;
  componentGroup: string;
  manufacturerName: string;
  material: string;
  measureType: string;
  productClass: string;
  productLine: string;
  productName: string;
  productType: string;
  quantity: number;
  traser?: DiscoveryTradeServiceData
}
