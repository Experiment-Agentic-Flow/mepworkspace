import { WbsFieldUpdate } from "./wbs-field-update";

export interface WbsUpdate {
  estimateId: string;
  lineIds: string[];
  workBreakdown1: WbsFieldUpdate;
  workBreakdown2: WbsFieldUpdate;
  workBreakdown3: WbsFieldUpdate;
  workBreakdown4: WbsFieldUpdate;
  workBreakdown5: WbsFieldUpdate;
  workBreakdown6: WbsFieldUpdate;
}
