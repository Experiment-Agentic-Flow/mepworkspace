export class BaseRateColumn {
    static constraints = {name: {minLength: 1, maxLength: 40}};
    name: string;
}

export class UserRateColumn {
    static constraints = {name: {minLength: 1, maxLength: 40}};
    name: string;
    applyTo: string; //the name of the base rate column to apply this to
    applyToEntireColumn: boolean;
    valueType: string; //'percent' or 'amount'
    value: number; //A number that is either a percent or a cost. Only used if applyToEntireColumn is true.
}

export class LabEqRateTableDto {
    static constraints = {name: {minLength: 1, maxLength: 80}};
    id: string;
    labeqdbId: string;
    name: string;
    baseRateColumns: BaseRateColumn[];
    userRateColumns: UserRateColumn[];
    isDeleted: boolean;
    lastModified: Date;
}
