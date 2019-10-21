import { WbsDto } from './wbs';

export class WbsTypeDto {
    static constraints = {
        code: { minLength: 3, maxLength: 30 },
        name: { minLength: 3, maxLength: 35 }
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
    wbses: WbsDto;
    created: Date;
    createdBy: string;
}
