import { CommonAnnotationGroupProps, CommonMaybeInWorkspaceGroupProps } from '../annotation-group';
import { AnnotationGroupType } from '../enums/annotation-group-type';
import { AnnotationType } from '../enums/annotation-type';
import { CommonAnnotationProps } from './common-annotation-props';

export type FreehandHighlighterAnnotation = CommonAnnotationProps & {
  groupType: AnnotationGroupType.freehandHighlighter;
  type: AnnotationType.path;
  highlighterPath: string;
  strokeLineCap: string;
};

export type FreehandHighlighterAnnotationGroup = CommonAnnotationGroupProps<FreehandHighlighterAnnotation> &
  CommonMaybeInWorkspaceGroupProps;
