import { ItemVM } from "./item";
import { WbsTypeVM } from "./wbstype";
import { CostCenterVM } from "./costcenter";

export class LibraryDataVM {
    id: string;
    name: string;
    notes: string;
    items: ItemVM[];
    wbsTypes: WbsTypeVM[];
    costCenters: CostCenterVM[];
}