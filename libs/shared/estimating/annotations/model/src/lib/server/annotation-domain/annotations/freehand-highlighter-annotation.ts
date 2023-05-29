import { AnnotationGroupType } from '../types/annotation-group-type';
import { AnnotationType } from '../types/annotation-type';
import { CommonAnnotationProps } from './common-annotation-props';

export type FreehandHighlighterAnnotation = CommonAnnotationProps & {
  groupType: AnnotationGroupType.freehandHighlighter;
  type: AnnotationType.path;
  highlighterPath: string;
};
