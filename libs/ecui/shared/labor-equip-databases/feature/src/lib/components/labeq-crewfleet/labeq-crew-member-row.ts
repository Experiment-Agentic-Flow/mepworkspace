import {
  CrewMember,
  LabEqRateTableMemberDto,
  LabEqTradeDto,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { TextInputLogic, TextInputLogicMode } from '@hcworkspace/ecui/ui-common';
import { FieldUtils } from '@hcworkspace/ecui/utils-common';

// this is a view  model for rows in the labeq crew member rows
export class LabEqCrewMemberRow {
  public id: string; // this id is only used for HTML element uniquness, it is not a record id
  public _code: string;
  public _name: string;
  public memberRate: number = 0;
  public totalMembersRate: number = 0;

  public totalCrewMembers: Number = 0;
  public totalCompositeRate: Number = 0;
  public totalCrewRate: Number = 0;

  quantityLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);

  constructor(
    public member: CrewMember,
    public trades: LabEqTradeDto[],
    public rateTableMembers?: LabEqRateTableMemberDto[],
    public selectedBaseRate?: string
  ) {
    this.id = FieldUtils.createGuidString();

    let trade = this.tradeById(member.tradeId);
    this._code = trade.code;
    this._name = trade.name;
    this.member = { ...member };

    if (this.rateTableMembers && trade && this.selectedBaseRate) {
      let rateTableMember = this.rateTableMembers.find((rtm) => rtm.tradeId === member.tradeId);
      let memberBaseRate = rateTableMember?.memberBaseRates?.find(
        (mb) => mb.baseRateColumnId === this.selectedBaseRate
      );
      this.memberRate = memberBaseRate?.totalRate;
      this.totalMembersRate = member.quantity * this.memberRate;
    }
  }

  private tradeById(id: string): { id: string; code: string; name: string } {
    return this.trades.find((t) => t.id == id) ?? { id: id, code: '', name: '' };
  }

  // private tradeByCode(code: string): { id: string, code: string, name: string } {
  //   return this.trades.find(t => t.code == code) ?? { id: "", code: code, name: ""};
  // }

  get code(): string {
    return this._code ?? '';
  }
  // set code(value: string) {
  //   const trade = this.tradeByCode(value);
  //   this._code = value;
  //   this._name = trade.name;
  //   this.member.tradeId = trade.id;
  // }

  get quantity(): number {
    return this.member.quantity;
  }
  set quantity(value: number) {
    this.member = { ...this.member };
    this.member.quantity = value;
  }

  get name(): string {
    return this._name;
  }
  get tradeId(): string {
    return this.member.tradeId;
  }
}
