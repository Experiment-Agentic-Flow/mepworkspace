import { WbsDto } from './wbs';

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
    
    constructor() {
        this.wbsTypeClient = WbsTypeClients.system;
    }

    id: string;
    code: string;
    name: string;
    order: number;
    parentWorkBreakDownTypeId: string;
    rootWorkBreakDownTypeId: string;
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
    
    wbses: WbsDto[];
    wbsTypeClient: WbsTypeClients;
    clientId: string;

    static isHierarchyWbsType(wbsTypeDto: WbsTypeDto): boolean {
      return wbsTypeDto && (wbsTypeDto.parentWorkBreakDownTypeId == undefined || wbsTypeDto.id === wbsTypeDto.rootWorkBreakDownTypeId);
    }
}
