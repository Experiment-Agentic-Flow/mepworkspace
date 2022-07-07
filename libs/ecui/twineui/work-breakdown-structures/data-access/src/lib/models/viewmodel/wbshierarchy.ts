import { WbsType } from "./wbstype";
import { WbsHierarchyDto  } from "../dto/wbshierarchy";
import { WbsTypeClients, WbsTypeDto } from "../dto/wbstype";
import { WbsDto } from "../dto/wbs";
import { Wbs } from "./wbs";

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

    matchesAnyId(id: string) {
      return id === this.id || this.wbsTypes.any(wt => wt.id === id);
    }

    // this is basically for easier writing of Unit Tests
    static createSimpleHierarchy(nameAndCodeAndId: string, count = 1, estimateTypeClientId = ""): WbsHierarchy {
        const hier = new WbsHierarchy();

        hier.id = nameAndCodeAndId;

        hier.code = nameAndCodeAndId;
        hier.name = nameAndCodeAndId;
        hier.order = 0;
        hier.isOnline = true;
        hier.isJobCostCategory = false;
        hier.wbsTypes = [];

        hier.wbsTypeClient = WbsTypeClients.system;
        hier.clientId = "";
        if (estimateTypeClientId) {
            hier.wbsTypeClient = WbsTypeClients.estimate;
            hier.clientId = estimateTypeClientId;
        }

        let wbsTypeParent: WbsType = undefined;
        for (let index = 0; index < count; ++index) {
            let levelNameAndCodeAndId = nameAndCodeAndId + " Level " + (index+1);
            let wbsType = new WbsType(levelNameAndCodeAndId, levelNameAndCodeAndId, levelNameAndCodeAndId);

            wbsType.isOnline = hier.isOnline;
            wbsType.isJobCostCategory = hier.isJobCostCategory;
    
            wbsType.rootWorkBreakDownTypeId = hier.id;
            wbsType.wbsTypeClient = WbsTypeClients.system;
            if (estimateTypeClientId) {
                wbsType.wbsTypeClient = WbsTypeClients.estimate;
                wbsType.clientId = estimateTypeClientId;
            }
    
            if (wbsTypeParent) {
              wbsType.parent = wbsTypeParent;
              wbsType.parentId = wbsType.parent.id;
            }
            
            const wbs = new Wbs();
            wbs.id = "wbs" + index.toString();
            wbs.name = "name "  + index.toString();
            wbs.workBreakDownTypeId = wbsType.id;
            if (wbsTypeParent && wbsTypeParent.wbses[0]) {
              wbs.parent = wbsTypeParent.wbses[0];
              wbs.parentWorkBreakDownId = wbs.parent.id;
            }
             
            wbsType.wbses = [wbs];

            wbsType.wbsHierarchy = hier;
            hier.wbsTypes.push(wbsType);
            wbsTypeParent = wbsType;
        }
        
        return hier;
    }

    // this is useful for Unit Tests
    createWbsTypeDtos(): WbsTypeDto[] {
      const wbsTypeDtos: WbsTypeDto[] = [];
      let wbsTypeHier = new WbsType();
      
      wbsTypeHier.id = this.id;
      wbsTypeHier.rootWorkBreakDownTypeId = this.id;
      wbsTypeHier.isOnline = this.isOnline;
      wbsTypeHier.name = this.name;
      wbsTypeHier.order = this.order;
      wbsTypeHier.wbsTypeClient = this.wbsTypeClient;
      wbsTypeHier.clientId = this.clientId;
      wbsTypeHier.isJobCostCategory = this.isJobCostCategory;
      wbsTypeHier.createdBy = this.createdBy;
      wbsTypeHier.lastModified = this.lastModified;      

      wbsTypeDtos.push(wbsTypeHier.toDto());

      this.wbsTypes.forEach(wt => wbsTypeDtos.push(wt.toDto()));

      wbsTypeDtos[1].parentWorkBreakDownTypeId = wbsTypeDtos[0].id;

      return wbsTypeDtos;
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
                const wbsTypeHier = wbsTypeSet.firstOrDefault(wt => wt.isHierarchyWbsType);
                if (! workBreakdownTypeIds || workBreakdownTypeIds.includes(wbsTypeHier.id)) {
                    const wbsHierarchy = new WbsHierarchy();

                    wbsHierarchy.id = wbsTypeHier.id;
                    wbsHierarchy.isOnline = wbsTypeHier.isOnline;
                    wbsHierarchy.name = wbsTypeHier.name;
                    wbsHierarchy.order = wbsTypeHier.order;
                    wbsHierarchy.wbsTypeClient = wbsTypeHier.wbsTypeClient;
                    wbsHierarchy.clientId = wbsTypeHier.clientId;
                    wbsHierarchy.isJobCostCategory = wbsTypeHier.isJobCostCategory;
                    wbsHierarchy.createdBy = wbsTypeHier.createdBy;
                    wbsHierarchy.lastModified = wbsTypeHier.lastModified;

                    wbsTypeSet.forEach(wt => {
                      wt.wbsHierarchyId = wbsHierarchy.id;
                      wt.wbsHierarchy = wbsHierarchy;
                    });

                    wbsHierarchy.setWbsTypes(wbsTypeSet.slice(1));
                    wbsHierarchy.wbsTypes[0].parent = undefined;
                    wbsHierarchy.wbsTypes[0].parentId = undefined;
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
