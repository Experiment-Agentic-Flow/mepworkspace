import { AreaTakeoffAnnotation } from './annotations/area-takeoff-annotation';
import { ArrowAnnotation } from './annotations/arrow-annotation';
import { AutoCountTakeoffAnnotation } from './annotations/auto-count-takeoff-annotation';
import { CircleAnnotation } from './annotations/circle-annotation';
import { DimensionAnnotation } from './annotations/dimension-annotation';
import { FreehandHighlighterAnnotation } from './annotations/freehand-highlighter-annotation';
import { LengthTakeoffAnnotation } from './annotations/length-takeoff-annotation';
import { LineHighlighterAnnotation } from './annotations/line-highlighter-annotation';
import { LinkedViewAnnotation } from './annotations/linked-view-annotation';
import { ManualCountTakeoffAnnotation } from './annotations/manual-count-takeoff-annotation';
import { NoteAnnotation } from './annotations/note-annotation';
import { PolygonAnnotation } from './annotations/polygon-annotation';
import { PolygonWorkspaceAnnotation } from './annotations/polygon-workspace-annotation';
import { RectangleAnnotation } from './annotations/rectangle-annotation';
import { RectangularWorkspaceAnnotation } from './annotations/rectangular-workspace-annotation';

export type Annotation = WorkspaceAnnotation | TakeoffAnnotation | NonTakeoffAnnotation;

export type WorkspaceAnnotation = RectangularWorkspaceAnnotation | PolygonWorkspaceAnnotation;

export type CountTakeoffAnnotation = ManualCountTakeoffAnnotation | AutoCountTakeoffAnnotation;

export type TakeoffAnnotation =
  | AreaTakeoffAnnotation
  | CountTakeoffAnnotation
  | LengthTakeoffAnnotation;

export type NonTakeoffAnnotation =
  | PolygonAnnotation
  | RectangleAnnotation
  | CircleAnnotation
  | NoteAnnotation
  | ArrowAnnotation
  | LineHighlighterAnnotation
  | FreehandHighlighterAnnotation
  | DimensionAnnotation
  | LinkedViewAnnotation;

type FilteredUnion<T, K extends string> = T extends { [Key in K]?: any } ? T : never;
/**
 * Utility type to filter the Annotation union to only those types that define the property given by key.
 * @example
 * type AnnotationsWithCircleStyle = AnnotationWith<'circleStyle'>;
 * // results in:
 * type AnnotationsWithCircleStyle = ManualCountTakeoffAnnotation | LengthTakeoffCircleAnnotation | AutoCountTakeoffAnnotation;
 */
export type AnnotationWith<TKey extends string> = FilteredUnion<Annotation, TKey>;
