import { CommonAnnotationGroupProps, CommonMaybeInWorkspaceGroupProps } from '../annotation-group';
import { AnnotationGroupType } from '../enums/annotation-group-type';
import {
  CommonCircleAnnotationProps,
  CommonConnectedAnnotationProps,
  CommonCountableAnnotationProps,
  CommonLineAnnotationProps,
} from './common-annotation-props';

type CommonPathwayAnnotationProps = CommonCountableAnnotationProps & {
  groupType: AnnotationGroupType.pathway;
  ordinal: number;
};

export type PathwayCircleAnnotation = CommonPathwayAnnotationProps &
  CommonCircleAnnotationProps &
  CommonConnectedAnnotationProps;

export type PathwayLineAnnotation = CommonPathwayAnnotationProps & CommonLineAnnotationProps;

export type PathwayAnnotation = PathwayCircleAnnotation | PathwayLineAnnotation;

export type PathwayAnnotationGroup = CommonAnnotationGroupProps<PathwayAnnotation> &
  CommonMaybeInWorkspaceGroupProps & {
    /** Pathway description. */
    customDescription: string;
  };
