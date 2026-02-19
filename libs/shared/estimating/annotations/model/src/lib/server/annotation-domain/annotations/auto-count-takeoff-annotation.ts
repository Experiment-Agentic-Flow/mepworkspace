import {
  CommonAnnotationGroupProps,
  CommonMaybeInWorkspaceGroupProps,
  CommonTakeoffAnnotationGroupProps,
} from '../annotation-group';
import { AnnotationGroupType } from '../enums/annotation-group-type';
import { CircleStyle } from '../enums/circle-style';
import {
  CommonCircleAnnotationProps,
  CommonCountableAnnotationProps,
  CommonPointTextProps,
  CommonTakeoffAnnotationProps,
  EndPoint,
} from './common-annotation-props';

export type AutoCountTakeoffAnnotation = CommonCircleAnnotationProps &
  CommonPointTextProps &
  CommonCountableAnnotationProps &
  CommonTakeoffAnnotationProps & {
    groupType: AnnotationGroupType.autoCountTakeoff;
    circleStyle: CircleStyle;
    symbolPointId?: string;
    /** NOT USED for count takeoff, but it exists because every circle defines this as the circumference. */
    length: number;
    /** NOT USED for count takeoff, but it exists because every circle defines the area. */
    area: number;
    ordinal: number;
    endPoint?: EndPoint;
  };

export type AutoCountTakeoffAnnotationGroup = CommonAnnotationGroupProps<AutoCountTakeoffAnnotation> &
  CommonTakeoffAnnotationGroupProps &
  CommonMaybeInWorkspaceGroupProps & {
    /** @deprecated */
    sourceName?: string;
  };
