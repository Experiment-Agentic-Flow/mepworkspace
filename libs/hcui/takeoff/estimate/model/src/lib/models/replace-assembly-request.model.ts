import { CalculationBaseType, ItemMeasureType } from "@hcworkspace/data-models/estimate-models";
import { LaborOrigin, Origin, PriceOrigin } from "@hcworkspace/takeoff/estimate/model";

export interface ReplaceAssemblyRequest {
  estimateId: string;

  estimateLineItemId: string; //only to replace the original assembly
  
  newDescription: string; //the new description of the assembly from the replacing assembly

  newItemId: string; //the new item line item id created from the replacing assembly

  catalog: string; //from the replacing assembly

  replaceAll: boolean;

  components: ReplaceAssemblyComponent[]; // create a new model that is the same with AssemblyReplaceComponent from the ELI Service 
  
}

export interface ReplaceAssemblyComponent {
    // Component base properties
    catalog: string;
    catalogNumber?: string;
    color?: string ;
    discountMultiplier: number;
    finish?: string;
    installationType?: string ;
    itemDescription: string;
    itemId: string;
    itemType?: string;
    labor: number;
    laborOrigin?: LaborOrigin;
    laborQuantity: number;
    laborType?: string;
    laborValues?: Record<string, number>;
    manufacturer?: string;
    material?: string;
    measureType?: ItemMeasureType;
    netPrice: number;
    origin: Origin;
    priceOrigin?: PriceOrigin;
    priceQuantity: number;
    sizes?: string[];
    sizeString?: string;
    unitPrice: number;
    upc?: string;

    // Assembly-specific properties
    calculationBaseType?: CalculationBaseType;
    itemFrequency: number;
    itemQuantity: number;
}