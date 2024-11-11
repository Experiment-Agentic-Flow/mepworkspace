import {
  AnnotationGroupType,
  AnnotationType,
  ImageAnnotation,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';

export type FabricImageAnnotation = UngroupedAnnotation<ImageAnnotation> & fabric.ConnectImage;
