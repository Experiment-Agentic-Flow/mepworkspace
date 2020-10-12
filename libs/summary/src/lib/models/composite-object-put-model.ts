import { TakeoffSummary } from "./takeoff-summary.model";
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';
import { Drawing } from "@hcworkspace/hcui/drawings/data-access";

export interface CompositeObjectPutView
{
    estimate: Estimate;
    takeoffSummary: TakeoffSummary;
    drawingList: Drawing[];
}

export class CompositeObjectPutModel implements CompositeObjectPutView {
  estimate: Estimate;
  takeoffSummary: TakeoffSummary;
  drawingList: Drawing[];
}