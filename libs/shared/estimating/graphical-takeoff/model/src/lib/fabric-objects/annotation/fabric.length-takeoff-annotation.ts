import {
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { ConnectableLine, ConnectedObject, MaybeDecorated } from '../common-fabric-props';
export type FabricLengthTakeoffCircleAnnotation = UngroupedAnnotation<LengthTakeoffCircleAnnotation> &
  fabric.Circle &
  MaybeDecorated &
  ConnectedObject<FabricLengthTakeoffLineAnnotation> & { supportHover?: boolean };

export type FabricLengthTakeoffLineAnnotation = UngroupedAnnotation<LengthTakeoffLineAnnotation> & ConnectableLine;

export type FabricLengthTakeoffAnnotation = FabricLengthTakeoffCircleAnnotation | FabricLengthTakeoffLineAnnotation;
