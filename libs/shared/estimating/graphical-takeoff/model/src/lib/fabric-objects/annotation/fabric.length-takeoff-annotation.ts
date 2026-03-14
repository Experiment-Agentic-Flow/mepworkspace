import {
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { ConnectableLine, ConnectedObject } from '../common/fabric.common-connection-props';
import { MaybeDecorated } from '../common/fabric.common-decoration-props';
import { FabricAnnotationProperties } from '../common/fabric.common-group-props';

export type FabricLengthTakeoffCircleAnnotation = FabricAnnotationProperties<LengthTakeoffCircleAnnotation> &
  fabric.Circle &
  MaybeDecorated &
  ConnectedObject<FabricLengthTakeoffLineAnnotation>;

export type FabricLengthTakeoffLineAnnotation = FabricAnnotationProperties<LengthTakeoffLineAnnotation> &
  ConnectableLine;

export type FabricLengthTakeoffAnnotation = FabricLengthTakeoffCircleAnnotation | FabricLengthTakeoffLineAnnotation;
