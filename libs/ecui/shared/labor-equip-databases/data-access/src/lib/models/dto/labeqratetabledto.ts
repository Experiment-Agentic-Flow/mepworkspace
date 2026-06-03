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

  // not used
  //
  // static createUserRateColumn(name: string, isPercent: boolean, value: number, applyToEntireColumn: boolean) {
  //   const ur = new UserRateColumn();
  //   ur.id = FieldUtils.createGuidString();
  //   ur.name = name;
  //   ur.valueType = isPercent ? LabEqUserRateColumnType.Percent : LabEqUserRateColumnType.Amount;
  //   ur.value = value;
  //   ur.applyToEntireColumn = applyToEntireColumn;

  //   return ur;
  // }

  static getMockRateTables(): LabEqRateTableDto[] {
    //TODO: replace these mock trades with real data when ready
    const rateTables: LabEqRateTableDto[] = [];

    let rateTable = new LabEqRateTableDto();
    rateTable.id = "rt1";
    rateTable.databaseId = "db1";
    rateTable.name = "Seattle";
    let brt1 = new BaseRateColumn();
    let brt2 = new BaseRateColumn();
    brt1.id = 'brc1'
    brt1.name = "Base rate"
    brt2.id = 'brc2'
    brt2.name = "Overtime"
    rateTable.baseRateColumns = [ brt1, brt2 ];

    let ur = new UserRateColumn();
    ur.id = 'urc1';
    ur.name = 'User Rate 1';
    ur.sumTo = ['brc1', 'brc2'];
    ur.valueType = 'amount';

    let ur1 = new UserRateColumn();
    ur1.id = 'urc2';
    ur1.name = 'User Rate 2';
    ur1.sumTo = ['brc1'];
    ur1.applyTo = 'urc1';
    ur1.valueType = 'Percent';
    rateTable.userRateColumns = [ur, ur1];
    rateTables.push(rateTable);

    //second rt
    let rateTable1 = new LabEqRateTableDto();
    rateTable1.baseRateColumns = [];
    rateTable1.userRateColumns = [];
    rateTable1.id = "rt2";
    rateTable1.databaseId = "db1";
    rateTable1.name = "Los Angeles";
    rateTables.push(rateTable1);

    //third rt
    let rateTable2 = new LabEqRateTableDto();
    rateTable2.id = "rt3";
    rateTable2.databaseId = "db1";
    rateTable2.name = "Phoenix";
    rateTable2.baseRateColumns = [];
    rateTable2.userRateColumns = [];
    rateTables.push(rateTable2);

    // fourth rt
    let rateTable3 = new LabEqRateTableDto();
    rateTable3.id = "rt4";
    rateTable3.databaseId = "db2";
    rateTable3.name = "Denver";
    brt1 = new BaseRateColumn();
    brt1.id = 'brc1';
    brt1.name = "Base rate";
    rateTable3.baseRateColumns = [brt1];
    rateTable3.userRateColumns = [];
    rateTables.push(rateTable3);


    return rateTables;
  }
}