import { CommonAnnotationGroupProps, CommonMaybeInWorkspaceGroupProps } from '../annotation-group';
import { AnnotationGroupType } from '../enums/annotation-group-type';
import { AnnotationType } from '../enums/annotation-type';
import { CircleStyle } from '../enums/circle-style';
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
    baseVertexStroke: string;
    baseFill: string;
    baseStrokeDashArray: number[];
  };

export type ArrowLineAnnotation = CommonArrowAnnotationProps &
  CommonLineAnnotationProps & {
    baseStrokeDashArray: number[];
  };

export type ArrowCircleAnnotation = CommonArrowAnnotationProps &
  CommonCircleAnnotationProps &
  CommonConnectedAnnotationProps & {
    circleStyle: CircleStyle;
    symbolPointId: string;
  };

export type ArrowAnnotation = ArrowTriangleAnnotation | ArrowLineAnnotation | ArrowCircleAnnotation;

export type ArrowAnnotationGroup = CommonAnnotationGroupProps<ArrowAnnotation> & CommonMaybeInWorkspaceGroupProps;
