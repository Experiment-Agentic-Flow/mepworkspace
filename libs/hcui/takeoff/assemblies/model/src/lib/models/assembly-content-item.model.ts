import { AssemblyType, ItemMeasureType } from "@hcworkspace/data-models/estimate-models";


export interface AssemblyContentItem {
  assemblyType?: AssemblyType;
  catalog: string;
  catalogNumber: string;
  children?: AssemblyContentItem[];
  assemblyItemFrequency?: number;
  itemDescription: string;
  itemId: string;
  itemType?: string;
  laborHours: number;
  manufacturerName: string;
  materialName?: string;
  measureType: ItemMeasureType;
  priceQuantity: number;
  laborQuantity: number;
  priceLaborUnitMeasure: string;
  unitPrice: number;
  quantity?: number;
  totalQuantity?: number;
}
