export enum LabEqType {
    Labor,
    Equipment
}

export class LabEqDbDto {
    static constraints = {name: {minLength: 3, maxLength: 80}};
    id: string;
    name: string;
    type: LabEqType;
    isDeleted: boolean;
    lastModified: Date;
}


