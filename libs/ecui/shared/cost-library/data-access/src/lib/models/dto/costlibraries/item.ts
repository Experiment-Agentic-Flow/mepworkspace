import { CostDto } from "./cost";

export class ItemDto {
    static constraints = {
        code: {minLength: 0, maxLength: 30},
        description: {minLength: 0, maxLength: 300},
        takeoffUnit: {minLength: 0, maxLength: 30},
        keyQuantityType: {minLength: 0, maxLength: 30},
        partNumber: {minLength: 0, maxLength: 100},
        priceCode: {minLength: 0, maxLength: 100},
    };
    id: string;
    libraryId: string;
    code: string;
    description: string;
    takeoffUnit: string;
    keyQuantityType: string;

    partNumber: string;
    priceCode: string;
    note: string;
    memo: string;
    imageId: string;
    imageName: string;
    isAssemblyHeader: boolean;
    formulaId: string;
    costs: { [costTypeCode: string] : CostDto; };
    workBreakDownIds: { [wbsTypeCode: string] : string; };
    isDeleted: boolean;
    isTaxable: boolean;

    static removeCostCenterFromCostKey(key: string): string {
        const tokens = key.split('@');
        return tokens[0];
    }
}

export enum ItemFieldNames {
    // these are special names that do not correspond directly to an item property name.
    // If you want to reference a real tem property, use FieldPath.nameof<T>("propertyname")
    costTypes = "costTypes",
    wbsTypes= "wbs",
}
