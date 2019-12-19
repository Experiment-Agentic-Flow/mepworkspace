import { stripGeneratedFileSuffix } from "@angular/compiler/src/aot/util";

export class WbsTypeDto {

    static constraints = class {
        static readonly codeMinLength = 3;
        static readonly codeMaxLength = 30;
        static readonly nameMinLength = 3;
        static readonly nameMaxLength = 200;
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
    lastModified: Date;
    lastModifiedBy: string;
    created: Date;
    createdBy: string;
}