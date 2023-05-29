import { AnnotationGroupType } from '../types/annotation-group-type';
import {
  CommonCircleAnnotationProps,
  CommonCountableAnnotationProps,
  CommonTakeoffAnnotationProps,
} from './common-annotation-props';

export type AutoCountTakeoffAnnotation = CommonCircleAnnotationProps &
  CommonCountableAnnotationProps &
  CommonTakeoffAnnotationProps & {
    groupType: AnnotationGroupType.autoCountTakeoff;
    /** NOT USED for count takeoff, but it exists because every circle defines this as the circumference. */
    length: number;
    /** NOT USED for count takeoff, but it exists because every circle defines the area. */
    area: number;
  };
