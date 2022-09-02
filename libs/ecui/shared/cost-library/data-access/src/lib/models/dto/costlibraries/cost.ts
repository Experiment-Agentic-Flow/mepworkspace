export class CostDto {
    static constraints = {
        code: {minLength: 0, maxLength: 30}, 
        unit: {minLength: 0, maxLength: 30}
    };
    code: string;
    conversion: number;
    flags: number;
    unit: string;
    rate: number;
    quantityAdjustment: number;
    unitCost: number;
    jobCostCategoryId: string;
    costTypeId: string;
    costCenterId: string;
}