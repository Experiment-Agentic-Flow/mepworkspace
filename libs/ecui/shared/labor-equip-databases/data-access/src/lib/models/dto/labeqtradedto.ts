export class LabEqTradeDto {
    static constraints = {code: {minLength: 1, maxLength: 40}, name: {minLength: 0, maxLength: 80}};
    id: string;
    databaseId: string;
    code: string;
    name: string;
    isDeleted: boolean;
    lastModified: Date;
}

