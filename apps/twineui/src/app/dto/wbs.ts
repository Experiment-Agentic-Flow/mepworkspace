export class WbsDto {
    static constraints = {
        code: {minLength: 0, maxLength: 30},
        name: {minLength: 3, maxLength: 200},
        unit: {minLength: 0, maxLength: 30}
    };
    id: string;
    libraryId: string;
    code: string;
    name: string;
    quantity: string;
    unit: string;
    parentWorkBreakDownId: string;
    workBreakDownTypeId: string;
    lastModified: Date;
    lastModifiedBy: string;
    isOnline: boolean;
}
