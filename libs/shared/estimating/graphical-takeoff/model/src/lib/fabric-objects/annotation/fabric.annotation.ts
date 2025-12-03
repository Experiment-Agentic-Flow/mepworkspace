import { FabricAreaTakeoffAnnotation } from './fabric.area-takeoff-annotation';
import { FabricArrowAnnotation } from './fabric.arrow-annotation';
import { FabricAutoCountTakeoffAnnotation } from './fabric.auto-count-takeoff-annotation';
import { FabricAvoidanceAreaAnnotation } from './fabric.avoidance-area-annotation';
import { FabricCircleAnnotation } from './fabric.circle-annotation';
import { FabricDimensionAnnotation } from './fabric.dimension-annotation';
import { FabricFreehandHighlighterAnnotation } from './fabric.freehand-highlighter-annotation';
import { FabricImageAnnotation } from './fabric.image-annotation';
import { FabricLengthTakeoffAnnotation } from './fabric.length-takeoff-annotation';
import { FabricLineHighlighterAnnotation } from './fabric.line-highlighter-annotation';
import { FabricLinkedViewAnnotation } from './fabric.linked-view-annotation';
import { FabricManualCountTakeoffAnnotation } from './fabric.manual-count-takeoff-annotation';
import { FabricNoteAnnotation } from './fabric.note-annotation';
import { FabricPathwayAnnotation } from './fabric.pathway-annotation';
import { FabricPenAnnotation } from './fabric.pen-annotation';
import { FabricPolygonAnnotation } from './fabric.polygon-annotation';
import { FabricPolygonWorkspaceAnnotation } from './fabric.polygon-workspace-annotation';
import { FabricRectangleAnnotation } from './fabric.rectangle-annotation';
import { FabricRectangularWorkspaceAnnotation } from './fabric.rectangular-workspace-annotation';

export type FabricAnnotation = FabricTakeoffAnnotation | FabricNonTakeoffAnnotation;

export type FabricWorkspaceAnnotation = FabricRectangularWorkspaceAnnotation | FabricPolygonWorkspaceAnnotation;

export type FabricTakeoffAnnotation =
  | FabricAreaTakeoffAnnotation
  | FabricCountTakeoffAnnotation
  | FabricLengthTakeoffAnnotation;
export type FabricCountTakeoffAnnotation = FabricManualCountTakeoffAnnotation | FabricAutoCountTakeoffAnnotation;

export type FabricNonTakeoffAnnotation =
  | FabricWorkspaceAnnotation
  | FabricPolygonAnnotation
  | FabricRectangleAnnotation
  | FabricCircleAnnotation
  | FabricNoteAnnotation
  | FabricArrowAnnotation
  | FabricLineHighlighterAnnotation
  | FabricFreehandHighlighterAnnotation
  | FabricPenAnnotation
  | FabricDimensionAnnotation
  | FabricImageAnnotation
  | FabricLinkedViewAnnotation
  | FabricPathwayAnnotation
  | FabricAvoidanceAreaAnnotation;
