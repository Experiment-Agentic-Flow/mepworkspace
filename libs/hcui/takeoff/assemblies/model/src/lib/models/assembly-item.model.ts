import { ItemMeasureType } from "@hcworkspace/data-models/estimate-models";

export interface AssemblyItem {
    estimateLineItemId: string;
    assemblyItemId: string;
    catalog: string;
    catalogNumber?: string;
    frequency: number;
    frequencyManuallyChanged?: boolean;
    itemDescription: string;
    itemId: string;
    itemType: string;
    laborHours: number;
    laborQuantity: number;
    // laborType?: string;
    laborValues: Map<string, number>;
    manufacturer?: string;
    material?: string;
    measureType: ItemMeasureType;
    priceQuantity: number;
    quantity: number;
    quantityManuallyChanged?: boolean;
    size?: string;
    totalQuantity: number;
    unitPrice: number;
  }
  