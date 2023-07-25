import { CircleAnnotation, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';

export type FabricCircleAnnotation = UngroupedAnnotation<CircleAnnotation> & fabric.Circle;
