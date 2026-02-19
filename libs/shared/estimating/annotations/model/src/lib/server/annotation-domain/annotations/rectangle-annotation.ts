import { CommonAnnotationGroupProps, CommonMaybeInWorkspaceGroupProps } from '../annotation-group';
import { AnnotationGroupType } from '../enums/annotation-group-type';
import { AnnotationType } from '../enums/annotation-type';
import { CommonAnnotationProps } from './common-annotation-props';

export type RectangleAnnotation = CommonAnnotationProps & {
  type: AnnotationType.rectangle;
  groupType: AnnotationGroupType.rectangle;
  width: number;
  height: number;
  baseVertexStroke: string;
  baseFill: string;
  baseStrokeDashArray: number[];
  length: number;
  area: number;
};

export type RectangleAnnotationGroup = CommonAnnotationGroupProps<RectangleAnnotation> &
  CommonMaybeInWorkspaceGroupProps;
