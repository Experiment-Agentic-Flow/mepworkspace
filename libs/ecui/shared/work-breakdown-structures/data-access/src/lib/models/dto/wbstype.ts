import { WbsItemDto } from './wbs';

// See Nuget for details
export enum WbsTypeClients { 
    // System WBS
    system = 0,
    // TWINE's'
    estimate = 1
}

export class WbsTypeDto {
    static constraints = {
        code: { minLength: 0, maxLength: 35 },
        name: { minLength: 0, maxLength: 35 }
    };
    
    constructor(id?: string, code?: string, name?: string) {
        this.wbsTypeClient = WbsTypeClients.system;
        if (id != undefined)
            this.id = id;
        if (code != undefined)
            this.code = code;
        if (name != undefined)
            this.name = name;
    }

    id: string;
    code: string;
    name: string;
    order: number;
    parentWorkBreakDownTypeId: string;
    rootWorkBreakDownTypeId: string;  // this is the hierachy id
    wbsHierarchyId: string;
    isJobCostCategory: boolean;
    isOnline: boolean;
    isDefault: boolean;

    createdBy: string;
    createdById: string;
    created: Date;
    lastModifiedBy: string;
    lastModifiedById: string;
    lastModified: Date;
    
    wbses: WbsItemDto[];
    wbsTypeClient: WbsTypeClients;
    clientId: string;

    // a hierarchy dto is actually stored as a wbstype dto, but we can detect which ones are hierarchies
    static isHierarchyWbsType(wbsTypeDto: WbsTypeDto): boolean {
      return wbsTypeDto && (wbsTypeDto.parentWorkBreakDownTypeId == undefined || wbsTypeDto.id === wbsTypeDto.rootWorkBreakDownTypeId);
    }
}
