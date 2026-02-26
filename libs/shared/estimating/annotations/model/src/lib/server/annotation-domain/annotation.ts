import { AreaTakeoffAnnotation } from './annotations/area-takeoff-annotation';
import { ArrowAnnotation } from './annotations/arrow-annotation';
import { AutoCountTakeoffAnnotation } from './annotations/auto-count-takeoff-annotation';
import { AvoidanceAreaAnnotation } from './annotations/avoidance-area-annotation';
import { CircleAnnotation } from './annotations/circle-annotation';
import { DimensionAnnotation } from './annotations/dimension-annotation';
import { FreehandHighlighterAnnotation } from './annotations/freehand-highlighter-annotation';
import { ImageAnnotation } from './annotations/image-annotation';
import { LengthTakeoffAnnotation } from './annotations/length-takeoff-annotation';
import { LineHighlighterAnnotation } from './annotations/line-highlighter-annotation';
import { LinkedViewAnnotation } from './annotations/linked-view-annotation';
import { ManualCountTakeoffAnnotation } from './annotations/manual-count-takeoff-annotation';
import { NoteAnnotation } from './annotations/note-annotation';
import { PathwayAnnotation } from './annotations/pathway-annotation';
import { PenAnnotation } from './annotations/pen-annotation';
import { PolygonAnnotation } from './annotations/polygon-annotation';
import { PolygonWorkspaceAnnotation } from './annotations/polygon-workspace-annotation';
import { RectangleAnnotation } from './annotations/rectangle-annotation';
import { RectangularWorkspaceAnnotation } from './annotations/rectangular-workspace-annotation';

export type Annotation = TakeoffAnnotation | NonTakeoffAnnotation;

export type WorkspaceAnnotation = RectangularWorkspaceAnnotation | PolygonWorkspaceAnnotation;

export type TakeoffAnnotation = AreaTakeoffAnnotation | CountTakeoffAnnotation | LengthTakeoffAnnotation;
export type CountTakeoffAnnotation = ManualCountTakeoffAnnotation | AutoCountTakeoffAnnotation;

export type NonTakeoffAnnotation =
  | WorkspaceAnnotation
  | PolygonAnnotation
  | RectangleAnnotation
  | CircleAnnotation
  | NoteAnnotation
  | ArrowAnnotation
  | LineHighlighterAnnotation
  | FreehandHighlighterAnnotation
  | PenAnnotation
  | DimensionAnnotation
  | LinkedViewAnnotation
  | ImageAnnotation
  | PathwayAnnotation
  | AvoidanceAreaAnnotation;
