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
    let brt1 = new BaseRateColumn();
    let brt2 = new BaseRateColumn();
    brt1.name = "Base rate 1.1"
    brt2.name = "Base rate 1.2"
    rateTable.baseRateColumns = [ brt1, brt2 ];
    rateTable.userRateColumns = [];
    rateTables.push(rateTable);

    rateTable = new LabEqRateTableDto();
    rateTable.id = "rt2";
    rateTable.databaseId = "db1";
    rateTable.name = "Rate Table 2";
    brt1 = new BaseRateColumn();
    brt2 = new BaseRateColumn();
    brt1.name = "Base rate 2.1"
    brt2.name = "Base rate 2.2"
    rateTable.baseRateColumns = [ brt1, brt2 ];
    rateTable.userRateColumns = [];
    rateTables.push(rateTable);

    rateTable = new LabEqRateTableDto();
    rateTable.id = "rt3";
    rateTable.databaseId = "db1";
    rateTable.name = "Rate Table 3";
    rateTable.baseRateColumns = [];
    rateTable.userRateColumns = [];
    rateTables.push(rateTable);

    return rateTables;
  }
}