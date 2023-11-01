import {
  AnnotationType,
  DimensionLineAnnotation,
  DimensionVertexAnnotation,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { ConnectableLine, ConnectedObject } from '../common/fabric.common-connection-props';
import { MaybeDecorated } from '../common/fabric.common-decoration-props';

export type FabricDimensionLineAnnotation = UngroupedAnnotation<DimensionLineAnnotation> &
  MaybeDecorated &
  ConnectableLine;

export type FabricDimensionVertexAnnotation = UngroupedAnnotation<DimensionVertexAnnotation> &
  ConnectedObject<FabricDimensionLineAnnotation> &
  fabric.AmorphousVertex;

export type FabricDimensionAnnotation = FabricDimensionVertexAnnotation | FabricDimensionLineAnnotation;

declare global {
  namespace fabric {
    export class AmorphousVertex extends fabric.Object {
      readonly type: AnnotationType.amorphousVertex;
      lineEnding: 'singleLine' | 'doubleLine' | 'circle' | 'arrow' | 'reverseArrow';
      static fromObject(object: any, callback?: any, forceAsync?: any): AmorphousVertex;
      constructor(options?: ICircleOptions & { polygon?: any });
      initialize(this: AmorphousVertex, options?: IObjectOptions): AmorphousVertex;
    }
  }
}
