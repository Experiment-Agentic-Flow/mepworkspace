import { SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { MultiPageRunInfo } from './multi-page-run-info';

// export type

export type CanvasTool = {
  name?: string;
  selectMode?: boolean;
  groupMode?: boolean;
  takeoffId?: string;
  groupId?: string;
  isAddition?: boolean;
  additionStartId?: string;
  continuedRun?: boolean;
  runInfo?: MultiPageRunInfo;
  secondarySearchArea?: SecondarySearchArea;
  pointStyleSVG?: string;
  drawingCompare?: boolean;
  paused?: boolean;
  itemDescription?: string;
  step?: number;
  scalePage?: boolean;
  scaleFull?: boolean;
  hoverCursor?: string;
  source?: any;
};
