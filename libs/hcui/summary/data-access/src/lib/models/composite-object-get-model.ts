import { Estimate } from '@hcworkspace/shared/estimates/model';
import { Drawing } from "@hcworkspace/shared/drawings/model";

export interface CompositeObjectGetView
{
    estimate: Estimate;
    drawingList: Drawing[];
}

export class CompositeObjectGetModel implements CompositeObjectGetView {
  estimate: Estimate;
  drawingList: Drawing[];
}
