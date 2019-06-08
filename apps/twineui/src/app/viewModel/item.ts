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
    
    get isNewRow() {
        return this.id == undefined || this.id == "";
    }

    pendingDelete = false;
    // DVR: removed 'dto' below, you cannot rely on a dto being present, items 
    // created in the UI would not have a dto (only items read
    // in from the library service), so if you needed a dto you still 
    // would need to write code to generate it when it was not there.
    
    // Easy access for others (w/o back-and-forth constructions)
    //dto: ItemDto;
}