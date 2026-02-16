import { PathwayCircleAnnotation, PathwayLineAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { ConnectableLine, ConnectedObject } from '../common/fabric.common-connection-props';
import { FabricAnnotationProperties } from '../common/fabric.common-group-props';

export type FabricPathwayCircleAnnotation = FabricAnnotationProperties<PathwayCircleAnnotation> &
  ConnectedObject<FabricPathwayLineAnnotation> &
  fabric.Circle;

export type FabricPathwayLineAnnotation = FabricAnnotationProperties<PathwayLineAnnotation> & ConnectableLine;

export type FabricPathwayAnnotation = FabricPathwayCircleAnnotation | FabricPathwayLineAnnotation;
