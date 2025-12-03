import { AvoidanceAreaAnnotation, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';

export type FabricAvoidanceAreaAnnotation = UngroupedAnnotation<AvoidanceAreaAnnotation> & fabric.AvoidanceArea;
