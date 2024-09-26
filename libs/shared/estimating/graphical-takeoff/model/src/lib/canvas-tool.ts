import { SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { MultiPageRunInfo } from './multi-page-run-info';
import { ToolStyle } from './tool-style';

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
  style?: Partial<ToolStyle>;
  step?: number;
  scalePage?: boolean;
  scaleFull?: boolean;
  hoverCursor?: string;
  source?: any;
};
