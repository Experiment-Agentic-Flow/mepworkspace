import { CostDto } from "./cost";

export class ItemDto {
    static constraints = {
        code: {minLength: 0, maxLength: 30}, 
        description: {minLength: 0, maxLength: 300}, 
        takeOffUnit: {minLength: 0, maxLength: 30}, 
        partNumber: {minLength: 0, maxLength: 100},
        priceCode: {minLength: 0, maxLength: 100},
    };
    id: string;
    libraryId: string;
    code: string;
    description: string;
    takeOffUnit: string;
    partNumber: string;
    priceCode: string;
    note: string;
    isAssemblyHeader: boolean;
    formulaId: string;
    costs: { [costTypeCode: string] : CostDto; };
    workBreakDownIds: { [wbsTypeCode: string] : string; };

    static removeCostCenterFromCostKey(key: string): string {
        const tokens = key.split('@');
        return tokens[0];
    }
}

export enum ItemFieldNames {
    code = "code",
    costTypes = "costTypes",
    takeOffUnit = "takeOffUnit"
}