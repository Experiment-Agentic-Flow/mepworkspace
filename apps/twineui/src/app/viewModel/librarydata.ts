import { ItemVM } from "./item";
import { WbsTypeVM } from "./wbstype";
import { CostCenterVM } from "./costcenter";
import { CostTypeVM } from "./costtype";
import { WbsVM } from "./wbs";

export class LibraryDataVM {
    id: string;
    name: string;
    notes: string;
    items: ItemVM[];
    wbsTypes: WbsTypeVM[];
    costCenters: CostCenterVM[];
    systemWbsTypes: WbsTypeVM[];
    systemWbses: WbsVM[];
    systemCostTypes: CostTypeVM[];
    formulas: {id: string, name: string}[]; // not sure it this will live here or not!
    enablePricing: boolean;

    // TODO: Remove when done sample lib
    static sampleId = "12345";
    get isSampleLib(){return this.id == LibraryDataVM.sampleId}

    get wbsTypesOrdered(): WbsTypeVM[] {
        if(this.wbsTypes)
            return this.wbsTypes.sort(wbs => wbs.order);

        return [];
    }
}