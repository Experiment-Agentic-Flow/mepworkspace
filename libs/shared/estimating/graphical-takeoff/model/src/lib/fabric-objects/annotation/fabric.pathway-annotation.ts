import {
  PathwayCircleAnnotation,
  PathwayLineAnnotation,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { ConnectableLine, ConnectedObject } from '../common/fabric.common-connection-props';

export type FabricPathwayCircleAnnotation = UngroupedAnnotation<PathwayCircleAnnotation> &
  ConnectedObject<FabricPathwayLineAnnotation> &
  fabric.Circle;

export type FabricPathwayLineAnnotation = UngroupedAnnotation<PathwayLineAnnotation> & ConnectableLine;

export type FabricPathwayAnnotation = FabricPathwayCircleAnnotation | FabricPathwayLineAnnotation;
