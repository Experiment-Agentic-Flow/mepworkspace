import {
  CommonAnnotationGroupProps,
  CommonMaybeInWorkspaceGroupProps,
  CommonTakeoffAnnotationGroupProps,
} from '../annotation-group';
import { AnnotationGroupType } from '../enums/annotation-group-type';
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

export type AreaTakeoffAnnotationGroup = CommonAnnotationGroupProps<AreaTakeoffAnnotation> &
  CommonTakeoffAnnotationGroupProps &
  CommonMaybeInWorkspaceGroupProps;
