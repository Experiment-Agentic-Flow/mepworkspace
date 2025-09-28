import { LaborOrigin, Origin, PriceOrigin } from "@hcworkspace/takeoff/estimate/model";
import { CalculationBaseType } from "./calculation-base-type";
import { LaborUnits } from "@hcworkspace/shared/estimating/estimates/model";

export interface DesignationComponent {
    calculationBaseType: CalculationBaseType;
    catalog: string;
    catalogNumber: string;
    color: string;
    discountMultiplier: number;
    finish: string;
    id: string;
    installationType: string;
    itemDescription: string;
    itemId: string;
    itemType: string;
    itemFrequency: number;
    itemQuantity: number;
    labor: number;
    laborOrigin: LaborOrigin;
    laborQuantity: number;
    laborType: LaborUnits;
    laborValues: {};
    manufacturer: string;
    material: string;
    measureType: string;
    netPrice: number;
    origin: Origin;
    priceOrigin: PriceOrigin;
    priceQuantity: number;
    quantity: number;
    sizes: string[];
    sizeString: string;
    unitPrice: number;
    upc: string;
}