

import { AdjustmentMethod } from './AdjustmentMethod';

export class EstimateCostDto {       

            
    static readonly errors = {
            
        existingItemIdPlusCostTypeId: "e3ffec86-c378-46e1-dd64-bb1e15255801",
    }

    static typeId: string = "A274E27F-8A9D-4CE4-9DE1-1BD48315668F";
    
    keys?: any[];
    id?: number;
    hasValidId?: boolean;
    isDeleted?: boolean;
    code?: string;
    conversion?: number;
    conversionAdjusted?: number;
    quantity?: number;
    quantityAdjustment?: number;
    quantityAdjustmentMethod?: AdjustmentMethod;
    quantityAdjusted?: number;
    unit?: string;
    rate?: number;
    costAdjustment?: number;
    costAdjustmentMethod?: AdjustmentMethod;
    rateAdjusted?: number;
    unitCost?: number;
    unitCostAdjusted?: number;
    total?: number;
    totalAdjusted?: number;
    grossUnitCost?: number;
    grossTotal?: number;
    estimateId?: number;
    itemId?: number;
    costTypeId?: number;
    jobCostCategoryId?: number;
    costCenterId?: number;
}


