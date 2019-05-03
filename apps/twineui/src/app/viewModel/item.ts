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
    
    // I think costCenters have to be represented as a dictionary of a dictionary.
    // An alternative would be to make the costs dictionary keys be optionally some sort
    // of compound key, like "Labor/Central" (or "Central/Labor")
    costCenters: { [costCenterName: string] : { [costTypeCode: string] : CostVM; }; };
}