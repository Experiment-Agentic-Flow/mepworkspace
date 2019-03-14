

import { CostTypeFlags } from './CostTypeFlags';
import { CostCategoryTypeFlags } from 'app/estimating/dto/CostCategoryTypeFlags';

export class EstimateCostTypeDto {       

    isLocked: boolean;

    static typeId: string = "51667EA1-3F61-45CC-8797-FC83DA7092CB";
    
    keys?: any[];
    id: number;
    hasValidId?: boolean;
    isDeleted?: boolean;
    name: string;
    code?: string;
    costTypeFlags?: CostTypeFlags;
    order?: CostCategoryTypeFlags;
    displayNameCode?: string;
    displayNameConversion?: string;
    displayNameConversionAdjusted?: string;
    displayNameQuantity?: string;
    displayNameQuantityAdjustment?: string;
    displayNameQuantityAdjustmentMethod?: string;
    displayNameQuantityAdjusted?: string;
    displayNameUnit?: string;
    displayNameRate?: string;
    displayNameCostAdjustment?: string;
    displayNameCostAdjustmentMethod?: string;
    displayNameRateAdjusted?: string;
    displayNameUnitCost?: string;
    displayNameUnitCostAdjusted?: string;
    displayNameTotal?: string;
    displayNameTotalAdjusted?: string;
    displayNameGrossUnitCost?: string;
    displayNameGrossTotal?: string;
    estimateId?: number;
    lastModified?: Date;

    pendingDelete?: boolean = false;
    pendingDuplicate?: boolean = false;

    get isNewCostType(): boolean {
        return this.id == undefined;
    }

    get isNewCostCategory(): boolean {
        return this.id == undefined;
    }

}


