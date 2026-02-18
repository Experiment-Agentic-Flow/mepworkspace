import { CommonAnnotationGroupProps } from '../annotation-group';
import { AnnotationGroupType } from '../enums/annotation-group-type';
import { AnnotationType } from '../enums/annotation-type';
import { CommonWorkspaceAnnotationProps } from './common-annotation-props';

export type RectangularWorkspaceAnnotation = CommonWorkspaceAnnotationProps & {
  type: AnnotationType.rectangularWorkspace;
  groupType: AnnotationGroupType.rectangularWorkspace;
  baseVertexStroke: string;
  baseFill: string;
  baseStrokeDashArray: number[];
};

export type RectangularWorkspaceAnnotationGroup = CommonAnnotationGroupProps<RectangularWorkspaceAnnotation>;
