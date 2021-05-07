import { Estimate } from '@hcworkspace/hcui/estimates/data-access';
import { Drawing } from "@hcworkspace/shared/drawings/data-access";
import { TakeoffSummary } from './takeoff-summary.model';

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