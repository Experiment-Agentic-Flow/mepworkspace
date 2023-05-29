import { AnnotationGroupType } from '../types/annotation-group-type';
import { AnnotationType } from '../types/annotation-type';
import { CommonAnnotationProps } from './common-annotation-props';

export type PolygonWorkspaceAnnotation = CommonAnnotationProps & {
  type: AnnotationType.polygonWorkspace;
  groupType: AnnotationGroupType.polygonWorkspace;
};
