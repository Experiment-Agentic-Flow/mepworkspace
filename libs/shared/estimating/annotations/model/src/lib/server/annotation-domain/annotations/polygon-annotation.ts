import { AnnotationGroupType } from '../types/annotation-group-type';
import { AnnotationType } from '../types/annotation-type';
import { CommonPolygonAnnotationProps } from './common-annotation-props';

export type PolygonAnnotation = CommonPolygonAnnotationProps & {
  type: AnnotationType.polygon;
  groupType: AnnotationGroupType.polygon;
  points: { x: number; y: number }[];
  /** scaled area */
  area: number;
  /** scaled perimeter */
  length: number;
  /** unscaled perimeter in pixels */
  rawLength: number;
};
