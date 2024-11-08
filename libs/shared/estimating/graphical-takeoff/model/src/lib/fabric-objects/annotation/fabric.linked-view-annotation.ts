import {
  AnnotationGroupType,
  AnnotationType,
  LinkedViewAnnotation,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';

export type FabricLinkedViewAnnotation = UngroupedAnnotation<LinkedViewAnnotation> & fabric.LinkedView;

