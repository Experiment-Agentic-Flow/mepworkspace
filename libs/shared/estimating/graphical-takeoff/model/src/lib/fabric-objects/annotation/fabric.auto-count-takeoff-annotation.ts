import { AutoCountTakeoffAnnotation, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { MaybeDecorated } from '../common/fabric.common-decoration-props';

export type FabricAutoCountTakeoffAnnotation = UngroupedAnnotation<AutoCountTakeoffAnnotation> &
  MaybeDecorated &
  fabric.Circle;
