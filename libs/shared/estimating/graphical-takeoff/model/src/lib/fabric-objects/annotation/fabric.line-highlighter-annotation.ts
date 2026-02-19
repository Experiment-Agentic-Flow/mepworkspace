import {
  LineHighlighterCircleAnnotation,
  LineHighlighterLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { ConnectableLine, ConnectedObject } from '../common/fabric.common-connection-props';
import { FabricAnnotationProperties } from '../common/fabric.common-group-props';

export type FabricLineHighlighterCircleAnnotation = FabricAnnotationProperties<LineHighlighterCircleAnnotation> &
  ConnectedObject<FabricLineHighlighterLineAnnotation> &
  fabric.Circle;

export type FabricLineHighlighterLineAnnotation = FabricAnnotationProperties<LineHighlighterLineAnnotation> &
  ConnectableLine;

export type FabricLineHighlighterAnnotation =
  | FabricLineHighlighterCircleAnnotation
  | FabricLineHighlighterLineAnnotation;
