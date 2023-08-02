import { AnnotationGroupType } from '../enums/annotation-group-type';
import { AnnotationType } from '../enums/annotation-type';
import {
  CommonAnnotationProps,
  CommonCircleAnnotationProps,
  CommonConnectedAnnotationProps,
  CommonLineAnnotationProps,
} from './common-annotation-props';

type CommonArrowAnnotationProps = CommonAnnotationProps & {
  groupType: AnnotationGroupType.arrow;
  ordinal: number;
};

export type ArrowTriangleAnnotation = CommonArrowAnnotationProps &
  CommonConnectedAnnotationProps & {
    type: AnnotationType.triangle;
  };

export type ArrowLineAnnotation = CommonArrowAnnotationProps & CommonLineAnnotationProps;

export type ArrowCircleAnnotation = CommonArrowAnnotationProps &
  CommonCircleAnnotationProps &
  CommonConnectedAnnotationProps;

export type ArrowAnnotation = ArrowTriangleAnnotation | ArrowLineAnnotation | ArrowCircleAnnotation;
