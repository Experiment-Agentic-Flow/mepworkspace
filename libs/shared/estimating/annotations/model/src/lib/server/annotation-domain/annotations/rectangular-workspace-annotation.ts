import { AnnotationGroupType } from '../types/annotation-group-type';
import { AnnotationType } from '../types/annotation-type';
import { CommonWorkspaceAnnotationProps } from './common-annotation-props';

export type RectangularWorkspaceAnnotation = CommonWorkspaceAnnotationProps & {
  type: AnnotationType.rectangularWorkspace;
  groupType: AnnotationGroupType.rectangularWorkspace;
};
