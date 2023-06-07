import { AnnotationGroupType } from '../types/annotation-group-type';
import { CircleStyle } from '../types/circle-style';
import {
  CommonCircleAnnotationProps,
  CommonContinuationPointProps,
  CommonCountableAnnotationProps,
  CommonTakeoffAnnotationProps,
} from './common-annotation-props';

export type ManualCountTakeoffAnnotation = CommonCircleAnnotationProps &
  CommonTakeoffAnnotationProps &
  CommonCountableAnnotationProps &
  CommonContinuationPointProps & {
    groupType: AnnotationGroupType.manualCountTakeoff;
    circleStyle: CircleStyle;
    symbolPointId?: string;
    pointText?: string;
    ordinal: number;
    /** NOT USED for count takeoff, but it exists because every circle defines this as the circumference. */
    length: number;
    /** NOT USED for count takeoff, but it exists because every circle defines the area. */
    area: number;
  };
