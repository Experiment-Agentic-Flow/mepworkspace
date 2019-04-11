import { CostDto } from "./cost";

export class ItemDto {
    id: string;
    libraryId: string;
    code: string;
    description: string;
    takeoffUnit: string;
    partNumber: string;
    priceCode: string;
    note: string;
    isAssemblyHeader: boolean;
    formulaId: string;
    costs: { [costTypeCode: string] : CostDto; };
    workBreakdownIds: { [wbsTypeCode: string] : string; };
}