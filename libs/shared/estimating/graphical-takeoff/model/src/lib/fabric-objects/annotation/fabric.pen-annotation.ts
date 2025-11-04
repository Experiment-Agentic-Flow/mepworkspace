import { PenAnnotation, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';

export type FabricPenAnnotation = Omit<UngroupedAnnotation<PenAnnotation>, 'penPath'> & fabric.Path;
