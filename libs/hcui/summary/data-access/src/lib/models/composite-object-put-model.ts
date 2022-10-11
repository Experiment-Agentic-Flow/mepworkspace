import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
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
