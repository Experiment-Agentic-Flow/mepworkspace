import { CircleAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { FabricAnnotationProperties } from '../common/fabric.common-group-props';

export type FabricCircleAnnotation = FabricAnnotationProperties<CircleAnnotation> & fabric.Circle;
