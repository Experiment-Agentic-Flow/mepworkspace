import { PolygonAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { FabricAnnotationProperties } from '../common/fabric.common-group-props';

export type FabricPolygonAnnotation = FabricAnnotationProperties<PolygonAnnotation> & fabric.Polygon;
