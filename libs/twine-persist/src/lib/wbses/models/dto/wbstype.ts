import { WbsDto } from './wbs';

// See Nuget for details
export enum WbsTypeClients
{ 
    costLibrary,
    estimate
}

export class WbsTypeDto {
    static constraints = {
        code: { minLength: 0, maxLength: 35 },
        name: { minLength: 0, maxLength: 35 }
    };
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
