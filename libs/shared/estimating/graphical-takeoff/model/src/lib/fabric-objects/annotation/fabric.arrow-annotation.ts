import {
  ArrowCircleAnnotation,
  ArrowLineAnnotation,
  ArrowTriangleAnnotation,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { ConnectableLine, ConnectedObject } from '../common/fabric.common-connection-props';

export type FabricArrowTriangleAnnotation = UngroupedAnnotation<ArrowTriangleAnnotation> &
  ConnectedObject<FabricArrowLineAnnotation> &
  fabric.Triangle;

export type FabricArrowLineAnnotation = UngroupedAnnotation<ArrowLineAnnotation> & ConnectableLine;

export type FabricArrowCircleAnnotation = UngroupedAnnotation<ArrowCircleAnnotation> &
  ConnectedObject<FabricArrowLineAnnotation> &
  fabric.Circle;

export type FabricArrowAnnotation =
  | FabricArrowTriangleAnnotation
  | FabricArrowLineAnnotation
  | FabricArrowCircleAnnotation;
