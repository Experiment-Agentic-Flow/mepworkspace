import { FieldUtils } from "@hcworkspace/ecui/utils-common";

export enum LabEqUserRateColumnType {
  Percent = "percent",
  Amount = "amount"
}

export class BaseRateColumn {
  static constraints = {code: {minLength: 1, maxLength: 40}, name: {minLength: 0, maxLength: 80}};
    id: string;
    name: string;
}

export class UserRateColumn {
  static constraints = {code: {minLength: 1, maxLength: 40}, name: {minLength: 0, maxLength: 80}};
    id: string;
    name: string;
    sumTo: string[];
    applyTo: string; //the name of the base rate column to apply this to
    applyToEntireColumn: boolean;
    valueType: string; //'percent' or 'amount'
    value: number; //A number that is either a percent or a cost. Only used if applyToEntireColumn is true.
}

export class LabEqRateTableDto {
  static constraints = { name: { minLength: 0, maxLength: 80 }, notes: { minLength: 0, maxLength: 100 } };
  id: string;
  databaseId: string;
  name: string;
  currency: string;
  multiplier: number;
  notes: string;
  baseRateColumns: BaseRateColumn[];
  userRateColumns: UserRateColumn[];
  isDeleted: boolean;
  lastModified: Date;
}

// This mock data is constructed to work with the other LabEq mock datas.  Do not edit it 
// in a way that would break the other mock data.  Don't remove it either.
export class MockLabEqRateTableDto {
  static createBaseRateColumn(name: string) {
    const br = new BaseRateColumn();
    br.name = name;
    return br;
  }

  static createUserRateColumn(name: string, isPercent: boolean, value: number, applyToEntireColumn: boolean) {
    const ur = new UserRateColumn();
    ur.id = FieldUtils.createGuidString();
    ur.name = name;
    ur.valueType = isPercent ? LabEqUserRateColumnType.Percent : LabEqUserRateColumnType.Amount;
    ur.value = value;
    ur.applyToEntireColumn = applyToEntireColumn;

    return ur;
  }

  static getMockRateTables(): LabEqRateTableDto[] {
    //TODO: replace these mock trades with real data when ready
    const rateTables: LabEqRateTableDto[] = [];

    let rateTable = new LabEqRateTableDto();
    rateTable.baseRateColumns = [];
    rateTable.userRateColumns = [];

    rateTable.id = "rt1";
    rateTable.databaseId = "db1";
    rateTable.name = "Seattle";
    let brt1 = new BaseRateColumn();
    let brt2 = new BaseRateColumn();
    brt1.name = "Base rate"
    brt2.name = "Overtime"
    rateTable.baseRateColumns = [ brt1, brt2 ];
    rateTable.userRateColumns = [];
    rateTables.push(rateTable);

    rateTable = new LabEqRateTableDto();
    // rateTable.baseRateColumns = [];
    // rateTable.userRateColumns = [];
    rateTable.id = "rt2";
    rateTable.databaseId = "db1";
    rateTable.name = "Los Angeles";
    // brt1 = new BaseRateColumn();
    // brt2 = new BaseRateColumn();
    // brt1.name = "Base rate"
    // brt2.name = "Overtime"
    // rateTable.baseRateColumns = [ brt1, brt2 ];
    // rateTable.userRateColumns = [];
    rateTables.push(rateTable);

    rateTable = new LabEqRateTableDto();
    rateTable.baseRateColumns = [];
    rateTable.userRateColumns = [];
    rateTable.id = "rt3";
    rateTable.databaseId = "db1";
    rateTable.name = "Phoenix";
    rateTable.baseRateColumns = [];
    rateTable.userRateColumns = [];
    rateTables.push(rateTable);

    rateTable = new LabEqRateTableDto();
    rateTable.baseRateColumns = [];
    rateTable.userRateColumns = [];
    rateTable.id = "rt4";
    rateTable.databaseId = "db2";
    rateTable.name = "Denver";
    brt1 = new BaseRateColumn();
    brt1.name = "Base rate";
    rateTable.baseRateColumns = [brt1];
    rateTable.userRateColumns = [];
    rateTables.push(rateTable);


    return rateTables;
  }
}