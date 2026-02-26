import { AvoidanceAreaAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { FabricAnnotationProperties } from '../common/fabric.common-group-props';

export type FabricAvoidanceAreaAnnotation = FabricAnnotationProperties<AvoidanceAreaAnnotation> & fabric.AvoidanceArea;
