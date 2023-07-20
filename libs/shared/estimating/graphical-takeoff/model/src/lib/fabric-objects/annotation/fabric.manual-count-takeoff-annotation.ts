import { ManualCountTakeoffAnnotation, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { MaybeDecorated } from '../common/fabric.common-decoration-props';

export type FabricManualCountTakeoffAnnotation = UngroupedAnnotation<ManualCountTakeoffAnnotation> &
  fabric.Circle &
  MaybeDecorated & { supportHover?: boolean };
