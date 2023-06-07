import { AnnotationGroupType } from '../types/annotation-group-type';
import { CircleStyle } from '../types/circle-style';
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
    circleStyle: CircleStyle;
    symbolPointId?: string;
    pointText?: string;
  };

export type LengthTakeoffLineAnnotation = CommonLengthTakeoffAnnotationProps &
  CommonLineAnnotationProps & {
    baseStrokeDashArray: number[];
    /** @deprecated The value of `baseStrokeDashArray` should be the source of truth. */
    strokeDashArray: number[];
    /** @deprecated The value of `baseStrokeDashArray` should be the source of truth. */
    linePattern: {
      name: string;
      strokeDashArray: number[];
    };
  };

export type LengthTakeoffAnnotation = LengthTakeoffCircleAnnotation | LengthTakeoffLineAnnotation;
