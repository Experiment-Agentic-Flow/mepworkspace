import { SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { MultiPageRunInfo } from './multi-page-run-info';
import { ToolStyle } from './tool-style';

export interface CanvasTool {
  name?: string;
  selectMode?: boolean;
  groupMode?: boolean;
  takeoffId?: string;
  groupId?: string;
  takeoffItem?: any;
  isAddition?: boolean;
  activeSymbolPath?: string;
  svgWidth?: number;
  svgHeight?: number;
  continuedRun?: boolean;
  runInfo?: MultiPageRunInfo;
  secondarySearchArea?: SecondarySearchArea;
  pointStyleSVG?: string;
  drawingCompare?: boolean;
  paused?: boolean;
  style?: Partial<ToolStyle>;
  step?: number;
  scalePage?: boolean;
  scaleFull?: boolean;
  hoverCursor?: string;
}
