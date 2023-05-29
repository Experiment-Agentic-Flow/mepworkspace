import { AnnotationGroupType } from '../types/annotation-group-type';
import { AnnotationType } from '../types/annotation-type';
import {
  CommonAnnotationProps,
  CommonCircleAnnotationProps,
  CommonLineAnnotationProps,
} from './common-annotation-props';

type CommonArrowAnnotationProps = CommonAnnotationProps & {
  groupType: AnnotationGroupType.arrow;
};

export type ArrowTriangleAnnotation = CommonArrowAnnotationProps & {
  type: AnnotationType.triangle;
};

export type ArrowLineAnnotation = CommonArrowAnnotationProps & CommonLineAnnotationProps;

export type ArrowCircleAnnotation = CommonArrowAnnotationProps & CommonCircleAnnotationProps;

export type ArrowAnnotation = ArrowTriangleAnnotation | ArrowLineAnnotation | ArrowCircleAnnotation;
