import { CostVM } from "./cost";
import { WbsVM } from "./wbs";

export class ItemVM {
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
    costs: { [costTypeCode: string] : CostVM; };
    wbses: { [wbsTypeCode: string] : WbsVM; };
    
    // New/duplicated ones have id but no code
    get isNewRow() {
        return this.code == undefined;
    }

    pendingDelete = false;
}