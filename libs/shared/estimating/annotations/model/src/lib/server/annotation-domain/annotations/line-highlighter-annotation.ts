import { AnnotationGroupType } from '../enums/annotation-group-type';
import {
  CommonAnnotationProps,
  CommonCircleAnnotationProps,
  CommonConnectedAnnotationProps,
  CommonLineAnnotationProps,
} from './common-annotation-props';

type CommonLineHighlighterAnnotationProps = CommonAnnotationProps & {
  groupType: AnnotationGroupType.lineHighlighter;
  ordinal: number;
};

export type LineHighlighterCircleAnnotation = CommonLineHighlighterAnnotationProps &
  CommonCircleAnnotationProps &
  CommonConnectedAnnotationProps;

export type LineHighlighterLineAnnotation = CommonLineHighlighterAnnotationProps & CommonLineAnnotationProps;

export type LineHighlighterAnnotation = LineHighlighterCircleAnnotation | LineHighlighterLineAnnotation;
