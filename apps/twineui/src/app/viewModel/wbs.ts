import { WbsTypeVM } from "./wbstype";

export class WbsVM {
    id: string;
    libraryId: string;
    code: string;
    name: string;
    quantity: string;
    unit: string;
    parent: WbsVM;
    wbsType: WbsTypeVM;
}