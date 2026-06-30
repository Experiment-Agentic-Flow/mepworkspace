import { MultiDrawingLink } from '@hcworkspace/shared/estimating/annotations/model';

export interface CanvasTooltipInfo {
  display: boolean;
  coords: fabric.Point;
  multiDrawingLink?: MultiDrawingLink;
}
