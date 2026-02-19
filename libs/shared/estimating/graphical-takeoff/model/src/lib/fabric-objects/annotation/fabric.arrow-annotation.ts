import {
  ArrowCircleAnnotation,
  ArrowLineAnnotation,
  ArrowTriangleAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { ConnectableLine, ConnectedObject } from '../common/fabric.common-connection-props';
import { FabricAnnotationProperties } from '../common/fabric.common-group-props';

export type FabricArrowTriangleAnnotation = FabricAnnotationProperties<ArrowTriangleAnnotation> &
  ConnectedObject<FabricArrowLineAnnotation> &
  fabric.Triangle;

export type FabricArrowLineAnnotation = FabricAnnotationProperties<ArrowLineAnnotation> & ConnectableLine;

export type FabricArrowCircleAnnotation = FabricAnnotationProperties<ArrowCircleAnnotation> &
  ConnectedObject<FabricArrowLineAnnotation> &
  fabric.Circle;

export type FabricArrowAnnotation =
  | FabricArrowTriangleAnnotation
  | FabricArrowLineAnnotation
  | FabricArrowCircleAnnotation;
