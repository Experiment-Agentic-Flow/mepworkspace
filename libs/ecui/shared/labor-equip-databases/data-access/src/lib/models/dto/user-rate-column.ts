export enum LabEqUserRateColumnType {
  Percent = 'percent',
  Amount = 'amount',
}

export class UserRateColumn {
  static constraints = { code: { minLength: 1, maxLength: 40 }, name: { minLength: 0, maxLength: 80 } };
  id: string;
  name: string;
  sumTo: string[];
  applyTo: string; //the name of the base rate column to apply this to
  applyToEntireColumn: boolean;
  valueType: string; //'percent' or 'amount'
  value: number; //A number that is either a percent or a cost. Only used if applyToEntireColumn is true.
}
