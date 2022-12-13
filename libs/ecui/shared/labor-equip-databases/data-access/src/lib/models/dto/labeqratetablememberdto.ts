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
    tradeId: string;  // should we rename "tradeId" to "tradeOrPieceId"
    hidden: boolean;
    baseRates: MemberBaseRate[]; // In the order of LabEqRateTableDto.baseRateColumns
    userRates: MemberUserRate[]; // In the order of LabEqRateTableDto.userRateColumns
    isDeleted: boolean;
    lastModified: Date;
  }


// This mock data is constructed to work with the other LabEq mock datas.  Do not edit it 
// in a way that would break the other mock data.  Don't remove it either.
export class MockLabEqRateTableMemberDto {
  static getMockRateTableMembers(): LabEqRateTableMemberDto[] {
    //TODO: replace these mock trades with real data when ready
    const rateTableMembers: LabEqRateTableMemberDto[] = [];

    let rateTableMember = new LabEqRateTableMemberDto();
    rateTableMember.baseRates = [];
    rateTableMember.userRates = [];
    rateTableMember.id = "rtm1";
    rateTableMember.rateTableId = "rt1";
    rateTableMember.databaseId = "db1";
    rateTableMember.tradeId = "t1";

    let mbr = new MemberBaseRate();
    mbr.baseRate = 10;
    mbr.totalRate = 11;
    rateTableMember.baseRates.push(mbr);
    
    mbr = new MemberBaseRate();
    mbr.baseRate = 15;
    mbr.totalRate = 16.5;
    rateTableMember.baseRates.push(mbr);

    let mur = new MemberUserRate();
    mur.value = 1;
    rateTableMember.userRates.push(mur);

    rateTableMembers.push(rateTableMember);

    rateTableMember = new LabEqRateTableMemberDto();
    rateTableMember.baseRates = [];
    rateTableMember.userRates = [];
    rateTableMember.id = "rtm2";
    rateTableMember.rateTableId = "rt1";
    rateTableMember.databaseId = "db1";
    rateTableMember.tradeId = "t2";
    rateTableMembers.push(rateTableMember);

    rateTableMember = new LabEqRateTableMemberDto();
    rateTableMember.baseRates = [];
    rateTableMember.userRates = [];
    rateTableMember.id = "rtm3";
    rateTableMember.rateTableId = "rt1";
    rateTableMember.databaseId = "db1";
    rateTableMember.tradeId = "t3";
    rateTableMembers.push(rateTableMember);

    return rateTableMembers;
  }
}