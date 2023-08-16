import {
  LineHighlighterCircleAnnotation,
  LineHighlighterLineAnnotation,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { ConnectableLine, ConnectedObject } from '../common/fabric.common-connection-props';

export type FabricLineHighlighterCircleAnnotation = UngroupedAnnotation<LineHighlighterCircleAnnotation> &
  ConnectedObject<FabricLineHighlighterLineAnnotation> &
  fabric.Circle;

export type FabricLineHighlighterLineAnnotation = UngroupedAnnotation<LineHighlighterLineAnnotation> & ConnectableLine;

export type FabricLineHighlighterAnnotation =
  | FabricLineHighlighterCircleAnnotation
  | FabricLineHighlighterLineAnnotation;
