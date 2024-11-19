import { ItemMeasureType, CalculationBaseType } from "@hcworkspace/data-models/estimate-models";
import { ComponentProperties, DiscountOrigin, LaborOrigin, PriceOrigin } from "@hcworkspace/takeoff/estimate/model";
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

export interface AssemblyItem {
    estimateLineItemId: string;
    assemblyItemId: string;
    catalog: string;
    catalogNumber?: string;
    calculationBase?: CalculationBaseType;
    componentProperties?: ComponentProperties;
    frequency: number;
    frequencyManuallyChanged?: boolean;
    itemDescription: string;
    itemId: string;
    itemType: string;
    laborHours: number;
    laborQuantity: number;
    laborValues: {};
    manufacturer?: string;
    material?: string;
    measureType: ItemMeasureType;
    priceQuantity: number;
    quantity: number;
    quantityManuallyChanged?: boolean;
    size?: string;
    totalQuantity: number;
    unitPrice: number;
    discountMultiplier?: number;
    netPrice?: number;
    priceOrigin?: PriceOrigin;
    discountOrigin?: DiscountOrigin;
    laborOrigin?: LaborOrigin;
    laborType?: LaborUnits;
  }
