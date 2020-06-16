import { WbsDto } from './wbs';

// See Nuget for details
export enum WbsTypeClients
{ 
    // System WBS
    costLibrary,
    // TWINE's'
    estimate
}

export class WbsTypeDto {
    static constraints = {
        code: { minLength: 0, maxLength: 35 },
        name: { minLength: 0, maxLength: 35 }
    };
    
    constructor() {
        this.wbsTypeClient = WbsTypeClients.costLibrary;
    }

    id: string;
    code: string;
    name: string;
    order: number;
    parentWorkBreakDownTypeId: string;
    rootWorkBreakDownTypeId: string;
    wbsHierarchyId: string;
    isJobCostCategory: boolean;
    lastModifiedBy: string;
    lastModified: Date;
    isOnline: boolean;
    wbses: WbsDto[];
    created: Date;
    createdBy: string;
    isDefault: boolean;
    wbsTypeClient: WbsTypeClients;
    clientId: string;
}
