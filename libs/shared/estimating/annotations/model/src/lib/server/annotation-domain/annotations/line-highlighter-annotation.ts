import { AnnotationGroupType } from '../types/annotation-group-type';
import {
  CommonAnnotationProps,
  CommonCircleAnnotationProps,
  CommonLineAnnotationProps,
} from './common-annotation-props';

type CommonLineHighlighterAnnotationProps = CommonAnnotationProps & {
  groupType: AnnotationGroupType.lineHighlighter;
};

export type LineHighlighterCircleAnnotation = CommonLineHighlighterAnnotationProps & CommonCircleAnnotationProps;

export type LineHighlighterLineAnnotation = CommonLineHighlighterAnnotationProps & CommonLineAnnotationProps;

export type LineHighlighterAnnotation = LineHighlighterCircleAnnotation | LineHighlighterLineAnnotation;
