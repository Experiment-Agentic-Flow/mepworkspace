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
}