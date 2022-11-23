export class MemberBaseRate {
    rates: number[]; // an array of rates to be averaged or summed
    average: boolean; // average the rates or, if false, sum the rates
    baseRate: number; // the average or sum of rates
    totalRate: number; // the baseRate plus user rate columns
}

export class MemberUserRate {
    value: number; // A percent or an amount, depending on corresponding userRateColumn.valueType.
                   // It is either a per-row user-entered value or gotten from the corresponding 
                   // userRateColumn.value when userRateColumn.applyToEntireColumn is true.
    amount: number; // The value if value is an amount, otherwise calculated from value as a percent. See UserRateColumn
}

export class LabEqRateTableMemberDto {
    static constraints = {name: {minLength: 1, maxLength: 80}};
    id: string;
    databaseId: string;
    rateTableId: string;
    tradeId: string;
    hidden: boolean;
    baseRates: MemberBaseRate[]; // In the order of LabEqRateTableDto.baseRateColumns
    userRates: MemberUserRate[]; // In the order of LabEqRateTableDto.userRateColumns
    isDeleted: boolean;
    lastModified: Date;
}
