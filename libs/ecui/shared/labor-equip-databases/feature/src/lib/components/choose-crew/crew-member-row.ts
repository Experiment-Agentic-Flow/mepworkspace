import { LabEqTradeDto } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";

export class CrewMemberRow {
  trade: LabEqTradeDto;
  quantity: number = 0;
  tradeRate: number = 0;
  totalRate: number = 0;
}
