import { AnnotationGroupType } from '../enums/annotation-group-type';
import { AnnotationType } from '../enums/annotation-type';
import { CommonAnnotationProps } from './common-annotation-props';

export type AvoidanceAreaAnnotation = CommonAnnotationProps & {
  type: AnnotationType.avoidanceArea;
  groupType: AnnotationGroupType.avoidanceArea;
  baseVertexStroke: string;
  baseFill: string;
  baseStrokeDashArray: number[];
  points: { x: number; y: number }[];
};
