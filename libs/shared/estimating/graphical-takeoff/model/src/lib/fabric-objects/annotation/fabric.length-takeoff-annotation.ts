import {
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { ConnectableLine, ConnectedObject } from '../common/fabric.common-connection-props';
import { MaybeDecorated } from '../common/fabric.common-decoration-props';

export type FabricLengthTakeoffCircleAnnotation = UngroupedAnnotation<LengthTakeoffCircleAnnotation> &
  fabric.Circle &
  MaybeDecorated &
  ConnectedObject<FabricLengthTakeoffLineAnnotation> & { supportHover?: boolean };

export type FabricLengthTakeoffLineAnnotation = UngroupedAnnotation<LengthTakeoffLineAnnotation> & ConnectableLine;

export type FabricLengthTakeoffAnnotation = FabricLengthTakeoffCircleAnnotation | FabricLengthTakeoffLineAnnotation;
