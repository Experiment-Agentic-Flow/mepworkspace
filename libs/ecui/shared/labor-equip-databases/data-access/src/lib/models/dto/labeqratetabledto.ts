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
    databaseId: string;
    name: string;
    baseRateColumns: BaseRateColumn[];
    userRateColumns: UserRateColumn[];
    isDeleted: boolean;
    lastModified: Date;
}



// this is handy for development and Unit Tests
export class MockLabEqRateTableDto {
  static getMockRateTables(): LabEqRateTableDto[] {
    //TODO: replace these mock trades with real data when ready
    const rateTables: LabEqRateTableDto[] = [];

    let rateTable = new LabEqRateTableDto();
    rateTable.id = "rt1";
    rateTable.databaseId = "db1";
    rateTable.name = "Rate Table 1";
    rateTables.push(rateTable);

    rateTable = new LabEqRateTableDto();
    rateTable.id = "rt2";
    rateTable.databaseId = "db1";
    rateTable.name = "Rate Table 2";
    rateTables.push(rateTable);

    rateTable = new LabEqRateTableDto();
    rateTable.id = "rt3";
    rateTable.databaseId = "db1";
    rateTable.name = "Rate Table 3";
    rateTables.push(rateTable);

    return rateTables;
  }
}