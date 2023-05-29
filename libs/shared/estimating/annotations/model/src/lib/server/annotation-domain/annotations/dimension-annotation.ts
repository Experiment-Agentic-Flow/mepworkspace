import { AnnotationGroupType } from '../types/annotation-group-type';
import { AnnotationType } from '../types/annotation-type';
import { CommonAnnotationProps, CommonLineAnnotationProps } from './common-annotation-props';

type CommonDimensionAnnotationProps = CommonAnnotationProps & {
  groupType: AnnotationGroupType.dimension;
};

export type DimensionLineAnnotation = CommonDimensionAnnotationProps & CommonLineAnnotationProps;

export type DimensionVertexAnnotation = CommonDimensionAnnotationProps & {
  type: AnnotationType.amorphousVertex;
};

export type DimensionAnnotation = DimensionVertexAnnotation | DimensionLineAnnotation;
