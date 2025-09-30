import { AnnotationGroupType } from '../enums/annotation-group-type';
import { CircleStyle } from '../enums/circle-style';
import {
  CommonCircleAnnotationProps,
  CommonContinuationPointProps,
  CommonCountableAnnotationProps,
  CommonPointTextProps,
  CommonTakeoffAnnotationProps,
  EndPoint,
} from './common-annotation-props';

export type ManualCountTakeoffAnnotation = CommonCircleAnnotationProps &
  CommonTakeoffAnnotationProps &
  CommonCountableAnnotationProps &
  CommonContinuationPointProps &
  CommonPointTextProps & {
    groupType: AnnotationGroupType.manualCountTakeoff;
    circleStyle: CircleStyle;
    symbolPointId?: string;
    ordinal: number;
    /** NOT USED for count takeoff, but it exists because every circle defines this as the circumference. */
    length: number;
    /** NOT USED for count takeoff, but it exists because every circle defines the area. */
    area: number;
    endPoint?: EndPoint;
  };
