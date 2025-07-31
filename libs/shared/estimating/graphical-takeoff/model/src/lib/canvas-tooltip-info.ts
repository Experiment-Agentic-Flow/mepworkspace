import { AnnotationGroupType, LinkedView, MultiDrawingLink } from '@hcworkspace/shared/estimating/annotations/model';
import { MiscFabricGroupType } from './fabric-objects/fabric.group-type';

export interface CanvasTooltipInfo {
  display: boolean;
  coords: fabric.Point;
  groupType: AnnotationGroupType | MiscFabricGroupType;
  linkedView?: LinkedView;
  multiDrawingLink?: MultiDrawingLink;
}
