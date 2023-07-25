import {
  AnnotationGroupType,
  AnnotationType,
  LinkedViewAnnotation,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';

export type FabricLinkedViewAnnotation = UngroupedAnnotation<LinkedViewAnnotation> & fabric.LinkedView;

declare global {
  namespace fabric {
    class LinkedView extends fabric.Circle {
      readonly type: AnnotationType.linkedView;
      readonly groupType: AnnotationGroupType.linkedView;
    }
  }
}
