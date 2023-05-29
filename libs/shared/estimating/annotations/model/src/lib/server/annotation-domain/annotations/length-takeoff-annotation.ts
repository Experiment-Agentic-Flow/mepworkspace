import { AnnotationGroupType } from '../types/annotation-group-type';
import {
  CommonCircleAnnotationProps,
  CommonContinuationPointProps,
  CommonCountableAnnotationProps,
  CommonLineAnnotationProps,
  CommonTakeoffAnnotationProps,
} from './common-annotation-props';

type CommonLengthTakeoffAnnotationProps = CommonTakeoffAnnotationProps &
  CommonCountableAnnotationProps & {
    groupType: AnnotationGroupType.lengthTakeoff;
    ordinal: number;
    elevation?: number;
  };

export type LengthTakeoffCircleAnnotation = CommonLengthTakeoffAnnotationProps &
  CommonContinuationPointProps &
  CommonCircleAnnotationProps & {
    adder?: number;
    /** NOT USED for length takeoff circles, but it is defined because every circle defines this as the circumference. */
    length: number;
  };

export type LengthTakeoffLineAnnotation = CommonLengthTakeoffAnnotationProps & CommonLineAnnotationProps;

export type LengthTakeoffAnnotation = LengthTakeoffCircleAnnotation | LengthTakeoffLineAnnotation;
