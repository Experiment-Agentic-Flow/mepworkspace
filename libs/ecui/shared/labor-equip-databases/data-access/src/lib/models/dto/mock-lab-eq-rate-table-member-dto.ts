import { LabEqRateTableMemberDto } from './lab-eq-rate-table-member-dto';
import { MemberBaseRate } from './member-base-rate';
import { MemberUserRate } from './member-user-rate';

// This mock data is constructed to work with the other LabEq mock datas.  Do not edit it
// in a way that would break the other mock data.  Don't remove it either.
export class MockLabEqRateTableMemberDto {
  static getMockRateTableMembers(): LabEqRateTableMemberDto[] {
    const rateTableMembers: LabEqRateTableMemberDto[] = [];

    //first member
    let rateTableMember = new LabEqRateTableMemberDto();
    rateTableMember.id = 'rtm1';
    rateTableMember.databaseId = 'db1';
    rateTableMember.rateTableId = 'rt1';
    rateTableMember.tradeId = 't1';

    // rateTableMember.memberBaseRates = [];

    let baseRate = new MemberBaseRate();
    baseRate.baseRateColumnId = 'brc1';
    baseRate.totalRate = 0;
    baseRate.baseRate = 10;

    let baseRate1 = new MemberBaseRate();
    baseRate1.baseRateColumnId = 'brc2';
    baseRate1.baseRate = 0;
    baseRate1.totalRate = 44;
    rateTableMember.memberBaseRates = [baseRate, baseRate1];

    let userRate = new MemberUserRate();
    userRate.value = 0;
    userRate.amount = 100;
    userRate.userRateColumnId = 'urc1';

    let userRate1 = new MemberUserRate();
    userRate.value = 0;
    userRate.amount = 200;
    userRate.userRateColumnId = 'urc2';
    rateTableMember.memberUserRates = [userRate, userRate1];

    rateTableMembers.push(rateTableMember);

    //second member
    rateTableMember = new LabEqRateTableMemberDto();
    rateTableMember.id = 'rtm2';
    rateTableMember.databaseId = 'db1';
    rateTableMember.rateTableId = 'rt1';
    rateTableMember.tradeId = 't2';

    let br = new MemberBaseRate();
    baseRate.baseRateColumnId = 'brc1';
    // baseRate.totalRate = 40;
    baseRate.baseRate = 20;
    // rateTableMember.memberBaseRates.push(baseRate);

    let br1 = new MemberBaseRate();
    baseRate1.baseRateColumnId = 'brc2';
    baseRate1.baseRate = 20;
    // baseRate1.totalRate = 44;
    rateTableMember.memberBaseRates = [br, br1];

    let ur = new MemberUserRate();
    userRate.value = 10;
    userRate.amount = 3;
    userRate.userRateColumnId = 'urc2';
    rateTableMember.memberUserRates = [ur];

    rateTableMembers.push(rateTableMember);

    //third member
    rateTableMember = new LabEqRateTableMemberDto();
    rateTableMember.id = 'rtm3';
    rateTableMember.databaseId = 'db1';
    rateTableMember.rateTableId = 'rt1';
    rateTableMember.tradeId = 't3';

    baseRate = new MemberBaseRate();
    baseRate.baseRate = 30;
    baseRate.baseRateColumnId = 'brc1';

    baseRate1 = new MemberBaseRate();
    baseRate.baseRate = 30;
    baseRate1.baseRateColumnId = 'brc2';
    rateTableMember.memberBaseRates = [baseRate, baseRate1];

    userRate = new MemberUserRate();
    userRate.value = 10;
    userRate.amount = 3;
    rateTableMember.memberUserRates = [];

    rateTableMembers.push(rateTableMember);

    //fourth member
    rateTableMember = new LabEqRateTableMemberDto();
    rateTableMember.id = 'rtm4';
    rateTableMember.databaseId = 'db1';
    rateTableMember.rateTableId = 'rt1';
    rateTableMember.tradeId = 't6';

    rateTableMember.memberBaseRates = [];

    userRate = new MemberUserRate();
    userRate.value = 10;
    userRate.amount = 3;
    userRate.userRateColumnId = 'urc1';
    rateTableMember.memberUserRates = [userRate];

    rateTableMembers.push(rateTableMember);

    return rateTableMembers;
  }
}
