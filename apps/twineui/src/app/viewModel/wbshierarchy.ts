import { WbsTypeVM as WbsType } from "apps/twineui/src/app/viewModel/wbstype";
import { WbsHierarchyDto  } from "apps/twineui/src/app/dto/wbshierarchy";

export class WbsHierarchyVM {
    id: string;
    code: string;
    name: string;
    order: number;
    createdBy: string;
    lastModified: Date;
    created: Date;
    isOnline: boolean;
    lastModifiedBy: string;

    wbsTypes: WbsType[];

    static fromDto(dto: WbsHierarchyDto): WbsHierarchyVM {
        const vm = new WbsHierarchyVM();

        vm.id = dto.id;
        vm.code = dto.code;
        vm.name = dto.name;
        vm.order = dto.order;

        return vm;
    }

    setWbsTypes(wbsTypes: WbsType[]) {
        this.wbsTypes = wbsTypes;
        wbsTypes.forEach(wbsType => {
            if (wbsType.parentId) {
                wbsType.parent = wbsTypes.firstOrDefault(wt => wt.id === wbsType.parentId);
            }
            
            wbsType.wbsHierarchy = this;
        });
    }
}