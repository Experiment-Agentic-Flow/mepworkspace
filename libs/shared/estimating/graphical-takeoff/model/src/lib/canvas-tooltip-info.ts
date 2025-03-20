import { AnnotationGroupType, LinkedView, MultiDrawingLink } from '@hcworkspace/shared/estimating/annotations/model';

export interface CanvasTooltipInfo {
  display: boolean;
  coords: fabric.Point;
  groupType: AnnotationGroupType;
  linkedView?: LinkedView;
  multiDrawingLink?: MultiDrawingLink;
}
