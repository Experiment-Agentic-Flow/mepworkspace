import { AreaTakeoffAnnotation, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';

export type FabricAreaTakeoffAnnotation = UngroupedAnnotation<AreaTakeoffAnnotation> & fabric.Polygon;
