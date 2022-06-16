import { WbsType } from "./wbstype";
import { WbsHierarchyDto  } from "../dto/wbshierarchy";
import { WbsTypeClients } from "../dto/wbstype";

export class WbsHierarchy {
    id: string;
    code: string;
    name: string;
    order: number;
    isJobCostCategory: boolean;
    createdBy: string;
    lastModified: Date;
    created: Date;
    isOnline: boolean;
    lastModifiedBy: string;
    wbsTypeClient: WbsTypeClients;
    clientId: string;
        
    wbsTypes: WbsType[];

    constructor() {
        this.isJobCostCategory = false;
        this.wbsTypes = [];
    }

    // this is basically for easier writing of Unit Tests
    static createSimpleHierarchy(name: string, count = 1): WbsHierarchy {
        const hier = new WbsHierarchy();

        hier.id = name;
        hier.code = name;
        hier.name = name;
        hier.order = 0;
        hier.wbsTypes = [];

        let wbsTypeParent: WbsType = undefined;
        for (let index = 0; index < count; ++index) {
            let levelName = name + " Level " + (index+1);
            let wbsType = new WbsType(levelName, levelName, levelName);
            wbsType.parent = wbsTypeParent;
            wbsType.wbsHierarchy = hier;
            hier.wbsTypes.push(wbsType);
            wbsTypeParent = wbsType;
        }
        
        return hier;
    }

    static fromDto(dto: WbsHierarchyDto): WbsHierarchy {
        const hier = new WbsHierarchy();

        hier.id = dto.id;
        hier.code = dto.code;
        hier.name = dto.name;
        hier.order = dto.order;

        return hier;
    }

    // create WbsHierarchies from wbsTypes
    static getHierarchiesFromWbsTypes(systemWbsTypes: WbsType[], workBreakdownTypeIds?: string[]): WbsHierarchy[] {
        const wbsHierarchies = [];
        const set = new Set(systemWbsTypes.map (wt => wt.rootWorkBreakDownTypeId));
        const uniqueIds = Array.from(set);

        uniqueIds.forEach(id => {
            const wbsTypeSet = systemWbsTypes.filter(wt => wt.rootWorkBreakDownTypeId === id);
            if (wbsTypeSet.length > 1) {
                const wbsHierType = wbsTypeSet[0];
                if (! workBreakdownTypeIds || workBreakdownTypeIds.indexOf(wbsHierType.id) >= 0) {
                    const wbsHierarchy = new WbsHierarchy();

                    wbsHierarchy.id = wbsHierType.id;
                    wbsHierarchy.isOnline = wbsHierType.isOnline;
                    wbsHierarchy.name = wbsHierType.name;
                    wbsHierarchy.order = wbsHierType.order;
                    wbsHierarchy.isJobCostCategory = wbsHierType.isJobCostCategory;
                    wbsHierarchy.createdBy = wbsHierType.createdBy;
                    wbsHierarchy.lastModified = wbsHierType.lastModified;

                    wbsTypeSet.forEach(wt => {
                    wt.wbsHierarchyId = wbsHierarchy.id;
                    wt.wbsHierarchy = wbsHierarchy;
                    });

                    wbsHierarchy.wbsTypes = wbsTypeSet.slice(1);
                    wbsHierarchies.push(wbsHierarchy);
                }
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
