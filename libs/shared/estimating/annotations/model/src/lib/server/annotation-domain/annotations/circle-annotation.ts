import { AnnotationGroupType } from '../types/annotation-group-type';
import { CommonCircleAnnotationProps } from './common-annotation-props';

export type CircleAnnotation = CommonCircleAnnotationProps & {
  groupType: AnnotationGroupType.circle;
  /** scaled area of the circle (π * radius^2 * drawing scale factor) */
  area: number;
  /** scaled circumference of the circle (2π * radius * drawing scale factor) */
  length: number;
  /** circumference of the circle in pixels (2π * radius) */
  rawLength: number;
};
