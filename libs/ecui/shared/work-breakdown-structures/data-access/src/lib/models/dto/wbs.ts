export class WbsDto {
    static constraints = {
        code: {minLength: 0, maxLength: 30},
        name: {minLength: 0, maxLength: 200},
        unit: {minLength: 0, maxLength: 30}
    };
    id: string;
    libraryId: string;
    code: string;
    name: string;
    keyQuantityType: string;
    unit: string;    
    parentWorkBreakDownId: string;
    workBreakDownTypeId: string;
    rootWorkBreakDownTypeId: string;
    lastModified: Date;
    lastModifiedBy: string;
}
