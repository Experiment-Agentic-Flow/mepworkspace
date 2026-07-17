import { MemberBaseRate } from './member-base-rate';
import { MemberUserRate } from './member-user-rate';

export class LabEqRateTableMemberDto {
  static constraints = { name: { minLength: 1, maxLength: 80 } };
  id: string;
  databaseId: string;
  rateTableId: string;
  tradeId: string; // should we rename "tradeId" to "tradeOrPieceId"
  hidden: boolean;
  memberBaseRates: MemberBaseRate[]; // In the order of LabEqRateTableDto.baseRateColumns
  memberUserRates: MemberUserRate[]; // In the order of LabEqRateTableDto.userRateColumns
  isDeleted: boolean;
  lastModified: Date;
}
