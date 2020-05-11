import { WbsType } from "libs/work-breakdown-structures/src/lib/models/viewmodel/wbstype";
import { WbsHierarchyDto  } from "libs/twine-persist/src/lib/wbses/models/dto/wbshierarchy";

export class WbsHierarchy {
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

    static fromDto(dto: WbsHierarchyDto): WbsHierarchy {
        const vm = new WbsHierarchy();

        vm.id = dto.id;
        vm.code = dto.code;
        vm.name = dto.name;
        vm.order = dto.order;

        return vm;
    }

    // create WbsHierarchies from wbsTypes
    static getHierarchiesFromWbsTypes(systemWbsTypes: WbsType[]): WbsHierarchy[] {
        let wbsHierarchies = [];
        const set = new Set(systemWbsTypes.map (wt => wt.rootWorkBreakDownTypeId));
        const uniqueIds = Array.from(set);            
        uniqueIds.forEach(id => {
            let wbsTypeSet = systemWbsTypes.filter(wt => wt.rootWorkBreakDownTypeId == id);
            if (wbsTypeSet.length > 1) {
                let wbsHierarchy = new WbsHierarchy();
                wbsHierarchy.id = id;
                
                wbsTypeSet.forEach(wt => {
                  wt.wbsHierarchyId = wbsHierarchy.id;
                  wt.wbsHierarchy = wbsHierarchy; 
                });

                wbsHierarchy.name = wbsTypeSet[0].name;
                wbsHierarchy.wbsTypes = wbsTypeSet.slice(1);
                wbsHierarchies.push(wbsHierarchy);
            }
        });
    
    return wbsHierarchies;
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