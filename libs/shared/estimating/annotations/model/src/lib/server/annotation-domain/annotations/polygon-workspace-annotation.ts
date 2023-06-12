import { AnnotationGroupType } from '../types/annotation-group-type';
import { AnnotationType } from '../types/annotation-type';
import { CommonWorkspaceAnnotationProps } from './common-annotation-props';

export type PolygonWorkspaceAnnotation = CommonWorkspaceAnnotationProps & {
  type: AnnotationType.polygonWorkspace;
  groupType: AnnotationGroupType.polygonWorkspace;
  points: { x: number; y: number }[];
};
