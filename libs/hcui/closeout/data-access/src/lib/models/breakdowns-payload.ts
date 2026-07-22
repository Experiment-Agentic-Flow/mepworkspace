import { LaborHoursBreakdown } from './labor-hours-breakdown';

export interface BreakdownsPayload {
  drawingBreakdowns: LaborHoursBreakdown[];
  systemBreakdowns: LaborHoursBreakdown[];
  totalLabor: number;
  totalPrice: number;
  wbsBreakdowns: LaborHoursBreakdown[];
}
