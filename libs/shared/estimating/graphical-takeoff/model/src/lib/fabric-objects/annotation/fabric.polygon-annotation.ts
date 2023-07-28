import { PolygonAnnotation, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';

export type FabricPolygonAnnotation = UngroupedAnnotation<PolygonAnnotation> & fabric.Polygon;
