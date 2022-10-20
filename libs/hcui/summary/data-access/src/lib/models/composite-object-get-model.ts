import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

export interface CompositeObjectGetView {
  estimate: Estimate;
  drawingList: Drawing[];
}

export class CompositeObjectGetModel implements CompositeObjectGetView {
  estimate: Estimate;
  drawingList: Drawing[];
}
