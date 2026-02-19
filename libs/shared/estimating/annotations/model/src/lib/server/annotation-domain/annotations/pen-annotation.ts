import { CommonAnnotationGroupProps, CommonMaybeInWorkspaceGroupProps } from '../annotation-group';
import { AnnotationGroupType } from '../enums/annotation-group-type';
import { AnnotationType } from '../enums/annotation-type';
import { CommonAnnotationProps } from './common-annotation-props';

export type PenAnnotation = CommonAnnotationProps & {
  groupType: AnnotationGroupType.pen;
  type: AnnotationType.path;
  penPath: string;
  strokeLineCap: string;
};

export type PenAnnotationGroup = CommonAnnotationGroupProps<PenAnnotation> & CommonMaybeInWorkspaceGroupProps;
