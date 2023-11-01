import { RectangleAnnotation, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';

export type FabricRectangleAnnotation = UngroupedAnnotation<RectangleAnnotation> & fabric.Rect;
