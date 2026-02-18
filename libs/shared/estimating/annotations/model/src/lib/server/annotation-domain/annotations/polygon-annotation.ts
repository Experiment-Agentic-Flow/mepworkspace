import { CommonAnnotationGroupProps, CommonMaybeInWorkspaceGroupProps } from '../annotation-group';
import { AnnotationGroupType } from '../enums/annotation-group-type';
import { AnnotationType } from '../enums/annotation-type';
import { CommonPolygonAnnotationProps } from './common-annotation-props';

export type PolygonAnnotation = CommonPolygonAnnotationProps & {
  type: AnnotationType.polygon;
  groupType: AnnotationGroupType.polygon;
};

export type PolygonAnnotationGroup = CommonAnnotationGroupProps<PolygonAnnotation> & CommonMaybeInWorkspaceGroupProps;
