export class CostTypeDto {
    static constraints = {code: {minLength: 3, maxLength: 30}, name: {minLength: 3, maxLength: 35}, displayNames: {minLength: 0, maxLength: 50}};
    id: string;
    code: string;
    name: string;
    order: number;
    iconName: string;  
    costCategory: string;    
    lastModified: Date;  
    quantityAdjustmentMethod: number;
    costAdjustmentMethod: number;
    conversionFlags: number;
    displayNameCode: string;
    displayNameConversion: string;
    displayNameConversionAdjusted: string;
    displayNameQuantity: string;
    displayNameQuantityAdjustment: string;
    displayNameQuantityAdjustmentMethod: string;
    displayNameQuantityAdjusted: string;
    displayNameUnit: string;
    displayNameRate: string;
    displayNameCostAdjustment: string;
    displayNameCostAdjustmentMethod: string;
    displayNameRateAdjusted: string;
    displayNameUnitCost: string;
    displayNameUnitCostAdjusted: string;
    displayNameTotal: string;
    displayNameTotalAdjusted: string;
    displayNameGrossUnitCost: string;
    displayNameGrossTotal: string;
    isDeleted?: boolean;

    //isLocked?: boolean;
    //lastModified: Date;
    //pendingDelete?: boolean = false;
    //pendingDuplicate?: boolean = false;

  //get isNewCostCategory(): boolean {
  //  return this.id == undefined;
  //}
}
