import { RectangleAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { FabricAnnotationProperties } from '../common/fabric.common-group-props';

export type FabricRectangleAnnotation = FabricAnnotationProperties<RectangleAnnotation> & fabric.Rect;
