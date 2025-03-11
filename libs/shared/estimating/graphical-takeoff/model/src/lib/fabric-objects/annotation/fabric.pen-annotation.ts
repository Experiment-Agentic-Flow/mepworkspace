import { PenAnnotation, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';

export type FabricPenAnnotation = UngroupedAnnotation<PenAnnotation> & fabric.Path;
