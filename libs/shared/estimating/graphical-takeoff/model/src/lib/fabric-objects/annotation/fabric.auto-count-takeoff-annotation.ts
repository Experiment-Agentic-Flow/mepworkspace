import { AutoCountTakeoffAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { MaybeDecorated } from '../common/fabric.common-decoration-props';
import { FabricAnnotationProperties } from '../common/fabric.common-group-props';

export type FabricAutoCountTakeoffAnnotation = FabricAnnotationProperties<AutoCountTakeoffAnnotation> &
  MaybeDecorated &
  fabric.Circle;
