export class MemberUserRate {
  userRateColumnId: string;
  value: number; // A percent or an amount, depending on corresponding userRateColumn.valueType.
  // It is either a per-row user-entered value or gotten from the corresponding
  // userRateColumn.value when userRateColumn.applyToEntireColumn is true.
  amount: number; // The value if value is an amount, otherwise calculated from value as a percent. See UserRateColumn
}
