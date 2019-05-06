import { WbsVM } from "./wbs";

export class WbsTypeVM {
    id: string;
    code: string;
    name: string;
    order: number;
    parent: WbsTypeVM;
    wbses: WbsVM[];
    isJobCostCategory: boolean;
}