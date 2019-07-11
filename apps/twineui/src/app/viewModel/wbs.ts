import { WbsTypeVM } from "./wbstype";
import { WbsDto } from "../dto/wbs";

export class WbsVM {
    id: string;
    libraryId: string;
    code: string;
    name: string;
    quantity: string;
    unit: string;
    parentWorkBreakDownId: string;
    parent: WbsVM;
    wbsType: WbsTypeVM;

    static fromDto(dto: WbsDto, systemWbsTypes: WbsTypeVM[]) {
        let vm = new WbsVM();

        Object.assign(vm, dto);

        //look up wbstype record
        vm.wbsType = systemWbsTypes.find( wt => wt.id == dto.workBreakDownTypeId);

        return vm;
    }

    static buildHierarchy(wbses: WbsVM[]) {
        wbses.forEach(wbs => {
            if (wbs.parentWorkBreakDownId)
                wbs.parent = wbses.firstOrDefault(wt => wt.id === wbs.parentWorkBreakDownId);
        });
    }
}