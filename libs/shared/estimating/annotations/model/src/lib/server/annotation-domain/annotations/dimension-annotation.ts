import { AnnotationGroupType } from '../enums/annotation-group-type';
import { AnnotationType } from '../enums/annotation-type';
import {
  CommonAnnotationProps,
  CommonConnectedAnnotationProps,
  CommonLineAnnotationProps,
} from './common-annotation-props';

type CommonDimensionAnnotationProps = CommonAnnotationProps & {
  groupType: AnnotationGroupType.dimension;
};

export type DimensionLineAnnotation = CommonDimensionAnnotationProps &
  CommonLineAnnotationProps & {
    baseStrokeDashArray: number[];
  };

export type DimensionVertexAnnotation = CommonDimensionAnnotationProps &
  CommonConnectedAnnotationProps & {
    type: AnnotationType.amorphousVertex;
  };

export type DimensionAnnotation = DimensionVertexAnnotation | DimensionLineAnnotation;
