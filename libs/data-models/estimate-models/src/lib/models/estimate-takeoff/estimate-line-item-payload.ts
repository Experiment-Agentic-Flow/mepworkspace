import { EstimateLineItemBreakdown } from "./estimate-line-item-breakdown";

export interface EstimateLineItemPayload {
  drawingBreakdowns: EstimateLineItemBreakdown[];
  systemBreakdowns: EstimateLineItemBreakdown[];
  totalLabor: number;
  totalPrice: number;
  wbsBreakdowns: EstimateLineItemBreakdown[];
}
