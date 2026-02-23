import {
  CommonAnnotationGroupProps,
  CommonMaybeInWorkspaceGroupProps,
  CommonTakeoffAnnotationGroupProps,
} from '../annotation-group';
import { AnnotationGroupType } from '../enums/annotation-group-type';
import { CircleStyle } from '../enums/circle-style';
import {
  CommonCircleAnnotationProps,
  CommonConnectedAnnotationProps,
  CommonContinuationPointProps,
  CommonCountableAnnotationProps,
  CommonLineAnnotationProps,
  CommonPointTextProps,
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
  CommonConnectedAnnotationProps &
  CommonCircleAnnotationProps &
  CommonPointTextProps & {
    adder?: number;
    /** NOT USED for length takeoff circles, but it is defined because every circle defines this as the circumference. */
    length: number;
    circleStyle: CircleStyle;
    symbolPointId?: string;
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
    rawLength: number;
  };

export type LengthTakeoffAnnotation = LengthTakeoffCircleAnnotation | LengthTakeoffLineAnnotation;

export type LengthTakeoffAnnotationGroup = CommonAnnotationGroupProps<LengthTakeoffAnnotation> &
  CommonTakeoffAnnotationGroupProps &
  CommonMaybeInWorkspaceGroupProps & {
    multiPageId?: string;
    totalIsoLength?: number;
    /** @deprecated */
    sourceName?: string;
  };
