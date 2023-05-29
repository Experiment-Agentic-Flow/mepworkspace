import { AnnotationGroupType } from '../types/annotation-group-type';
import {
  CommonCountableAnnotationProps,
  CommonPolygonAnnotationProps,
  CommonTakeoffAnnotationProps,
} from './common-annotation-props';

export type AreaTakeoffAnnotation = CommonPolygonAnnotationProps &
  CommonTakeoffAnnotationProps &
  CommonCountableAnnotationProps & {
    groupType: AnnotationGroupType.areaTakeoff;
  };
