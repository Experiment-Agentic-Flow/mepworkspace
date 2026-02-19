import { DimensionLineAnnotation, DimensionVertexAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { ConnectableLine, ConnectedObject } from '../common/fabric.common-connection-props';
import { MaybeDecorated } from '../common/fabric.common-decoration-props';
import { FabricAnnotationProperties } from '../common/fabric.common-group-props';

export type FabricDimensionLineAnnotation = FabricAnnotationProperties<DimensionLineAnnotation> &
  MaybeDecorated &
  ConnectableLine;

export type FabricDimensionVertexAnnotation = FabricAnnotationProperties<DimensionVertexAnnotation> &
  ConnectedObject<FabricDimensionLineAnnotation> &
  fabric.AmorphousVertex;

export type FabricDimensionAnnotation = FabricDimensionVertexAnnotation | FabricDimensionLineAnnotation;
