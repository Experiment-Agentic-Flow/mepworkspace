import { CostVM } from "./cost";
import { WbsVM } from "./wbs";
import { ItemDto } from 'apps/twineui/src/app/dto/item';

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
    
    // I think costCenters have to be represented as a dictionary of a dictionary,
    // where each sub dictionary is in teh same form as the 'costs' field above
    // An alternative would be to make the costs dictionary keys be optionally some sort
    // of compound key, like "Labor/Central" (or "Central/Labor")
    costCenterCosts: { [costCenterName: string] : { [costTypeCode: string] : CostVM; }; };

    get isNewRow() {
        return this.code == undefined || this.code == "";
    }

    pendingDelete = false;
    pendingDuplicate = false;
    // Easy access for others (w/o back-and-forth constructions)
    dto: ItemDto;
}