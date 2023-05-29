import { AnnotationGroupType } from '../types/annotation-group-type';
import { AnnotationType } from '../types/annotation-type';
import { CommonAnnotationProps } from './common-annotation-props';

export type RectangleAnnotation = CommonAnnotationProps & {
  type: AnnotationType.rectangle;
  groupType: AnnotationGroupType.rectangle;
  width: number;
  height: number;
};
