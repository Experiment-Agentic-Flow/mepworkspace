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
    isLocked?: boolean;
    pendingDelete?: boolean = false;
    pendingDuplicate?: boolean = false;
    levelNo: number;
    childrenLevels: WbsVM[] = [];
    workBreakDownTypeId: string;

    static fromDto(dto: WbsDto, systemWbsTypes: WbsTypeVM[]) {
        let vm = new WbsVM();

        Object.assign(vm, dto);

        //look up wbstype record
        vm.wbsType = systemWbsTypes.find( wt => wt.id == dto.workBreakDownTypeId);

        return vm;
    }

    static buildHierarchy(wbses: WbsVM[]) {
        wbses.forEach(wbs => {
            if (wbs.parentWorkBreakDownId){
              //@ts-ignore
                wbs.parent = wbses.firstOrDefault(wt => wt.id === wbs.parentWorkBreakDownId);
              }
        });
    }

    get isNewParentWbs(): boolean {
      return this.id == undefined;
  }
}
