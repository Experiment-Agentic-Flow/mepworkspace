import { AnnotationGroupType } from '../types/annotation-group-type';
import { AnnotationType } from '../types/annotation-type';
import { CommonAnnotationProps } from './common-annotation-props';

export type RectangularWorkspaceAnnotation = CommonAnnotationProps & {
  type: AnnotationType.rectangularWorkspace;
  groupType: AnnotationGroupType.rectangularWorkspace;
};
