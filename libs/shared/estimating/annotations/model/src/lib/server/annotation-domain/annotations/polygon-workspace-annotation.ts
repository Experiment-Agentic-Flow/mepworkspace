import { CommonAnnotationGroupProps } from '../annotation-group';
import { AnnotationGroupType } from '../enums/annotation-group-type';
import { AnnotationType } from '../enums/annotation-type';
import { CommonWorkspaceAnnotationProps } from './common-annotation-props';

export type PolygonWorkspaceAnnotation = CommonWorkspaceAnnotationProps & {
  type: AnnotationType.polygonWorkspace;
  groupType: AnnotationGroupType.polygonWorkspace;
  points: { x: number; y: number }[];
  baseVertexStroke: string;
  baseFill: string;
  baseStrokeDashArray: number[];
};

export type PolygonWorkspaceAnnotationGroup = CommonAnnotationGroupProps<PolygonWorkspaceAnnotation>;
