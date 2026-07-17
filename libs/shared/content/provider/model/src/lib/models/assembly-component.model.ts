import { AccubidData } from './accubid-data.model';
import { TradeServiceData } from './trade-service-data.model';

export interface AssemblyComponent {
  accubid?: AccubidData;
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
  traser?: TradeServiceData;
  upc?: string;
  tsi?: string;
}
