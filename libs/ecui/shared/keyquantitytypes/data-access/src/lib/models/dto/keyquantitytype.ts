export class KeyQuantityTypeDto {
    static constraints = {name: {minLength: 3, maxLength: 35}};
    id: string;
    name: string;

    createdBy: string;
    createdById: string;
    created: Date;
    lastModifiedBy: string;
    lastModifiedById: string;
    lastModified: Date;
          
    isDeleted?: boolean;
}
