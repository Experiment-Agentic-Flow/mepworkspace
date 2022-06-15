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
    lastModified: Date;
    lastModifiedBy: string;
    created: Date;
    createdBy: string;
    wbses: WbsDto[];
    wbsTypeClient: WbsTypeClients;
    clientId: string;

    static isHierarchyWbsType(wbsTypeDto: WbsTypeDto): boolean {
      // TODO: change this to use "wbsTypeDto && wbsTypeDto.id === wbsTypeDto.parentWorkBreakDownTypeId" when service is fixed
      return wbsTypeDto && wbsTypeDto.parentWorkBreakDownTypeId == undefined;
    }
}
