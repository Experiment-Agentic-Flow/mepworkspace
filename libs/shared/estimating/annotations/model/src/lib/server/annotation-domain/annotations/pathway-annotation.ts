import { AnnotationGroupType } from '../enums/annotation-group-type';
import {
  CommonAnnotationProps,
  CommonCircleAnnotationProps,
  CommonConnectedAnnotationProps,
  CommonLineAnnotationProps,
} from './common-annotation-props';

type CommonPathwayAnnotationProps = CommonAnnotationProps & {
  groupType: AnnotationGroupType.pathway;
};

export type PathwayCircleAnnotation = CommonPathwayAnnotationProps &
  CommonCircleAnnotationProps &
  CommonConnectedAnnotationProps;

export type PathwayLineAnnotation = CommonPathwayAnnotationProps & CommonLineAnnotationProps;

export type PathwayAnnotation = PathwayCircleAnnotation | PathwayLineAnnotation;
