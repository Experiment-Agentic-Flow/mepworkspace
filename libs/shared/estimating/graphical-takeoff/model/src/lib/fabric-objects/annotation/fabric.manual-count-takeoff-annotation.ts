import { ManualCountTakeoffAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { MaybeDecorated } from '../common/fabric.common-decoration-props';
import { FabricAnnotationProperties } from '../common/fabric.common-group-props';

export type FabricManualCountTakeoffAnnotation = FabricAnnotationProperties<ManualCountTakeoffAnnotation> &
  fabric.Circle &
  MaybeDecorated;
