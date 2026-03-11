import { CommonAnnotationGroupProps, CommonMaybeInWorkspaceGroupProps } from '../annotation-group';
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
    lineEnding: 'singleLine' | 'doubleLine' | 'circle' | 'arrow' | 'reverseArrow';
  };

export type DimensionAnnotation = DimensionVertexAnnotation | DimensionLineAnnotation;

export type DimensionAnnotationGroup = CommonAnnotationGroupProps<DimensionAnnotation> &
  CommonMaybeInWorkspaceGroupProps;
