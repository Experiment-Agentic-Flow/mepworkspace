import { AreaTakeoffAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { FabricAnnotationProperties } from '../common/fabric.common-group-props';

export type FabricAreaTakeoffAnnotation = FabricAnnotationProperties<AreaTakeoffAnnotation> & fabric.Polygon;
