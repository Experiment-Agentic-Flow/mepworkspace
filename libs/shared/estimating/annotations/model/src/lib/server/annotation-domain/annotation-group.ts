import { Annotation } from './annotation';
import { AreaTakeoffAnnotationGroup } from './annotations/area-takeoff-annotation';
import { ArrowAnnotationGroup } from './annotations/arrow-annotation';
import { AutoCountTakeoffAnnotationGroup } from './annotations/auto-count-takeoff-annotation';
import { AvoidanceAreaAnnotationGroup } from './annotations/avoidance-area-annotation';
import { CircleAnnotationGroup } from './annotations/circle-annotation';
import { DimensionAnnotationGroup } from './annotations/dimension-annotation';
import { FreehandHighlighterAnnotationGroup } from './annotations/freehand-highlighter-annotation';
import { ImageAnnotationGroup } from './annotations/image-annotation';
import { LengthTakeoffAnnotationGroup } from './annotations/length-takeoff-annotation';
import { LineHighlighterAnnotationGroup } from './annotations/line-highlighter-annotation';
import { LinkedViewAnnotationGroup } from './annotations/linked-view-annotation';
import { ManualCountTakeoffAnnotationGroup } from './annotations/manual-count-takeoff-annotation';
import { NoteAnnotationGroup } from './annotations/note-annotation';
import { PathwayAnnotationGroup } from './annotations/pathway-annotation';
import { PenAnnotationGroup } from './annotations/pen-annotation';
import { PolygonAnnotationGroup } from './annotations/polygon-annotation';
import { PolygonWorkspaceAnnotationGroup } from './annotations/polygon-workspace-annotation';
import { RectangleAnnotationGroup } from './annotations/rectangle-annotation';
import { RectangularWorkspaceAnnotationGroup } from './annotations/rectangular-workspace-annotation';

/**
 * @remarks See server side definition of AnnotationGroup as AnnotationGroupView here: https://bitbucket.trimble.tools/projects/MP/repos/annotationservice/browse/src/AnnotationService/Models/Annotation/AnnotationGroupView.cs
 */
export type AnnotationGroup = TakeoffAnnotationGroup | NonTakeoffAnnotationGroup;

export type WorkspaceAnnotationGroup = RectangularWorkspaceAnnotationGroup | PolygonWorkspaceAnnotationGroup;

export type TakeoffAnnotationGroup =
  | AreaTakeoffAnnotationGroup
  | CountTakeoffAnnotationGroup
  | LengthTakeoffAnnotationGroup;
export type CountTakeoffAnnotationGroup = ManualCountTakeoffAnnotationGroup | AutoCountTakeoffAnnotationGroup;

export type NonTakeoffAnnotationGroup =
  | WorkspaceAnnotationGroup
  | PolygonAnnotationGroup
  | RectangleAnnotationGroup
  | CircleAnnotationGroup
  | NoteAnnotationGroup
  | ArrowAnnotationGroup
  | LineHighlighterAnnotationGroup
  | FreehandHighlighterAnnotationGroup
  | PenAnnotationGroup
  | DimensionAnnotationGroup
  | LinkedViewAnnotationGroup
  | ImageAnnotationGroup
  | PathwayAnnotationGroup
  | AvoidanceAreaAnnotationGroup;

export type CommonAnnotationGroupProps<TAnnotation extends Annotation = Annotation> = {
  id: string;
  annotations: TAnnotation[];
  drawingId: string;
  user?: AnnotationGroupUser;
  estimateId: string;
  subJobId?: string;
  order: number;
};

export type CommonTakeoffAnnotationGroupProps = {
  estimateLineItemId: string;
  /**
   * "Annotation Description" - can be set by the user
   */
  customDescription?: string;
  /**
   * "Item Description" - corresponds to the description of the item that it's linked to
   */
  description?: string;
};

export type CommonMaybeInWorkspaceGroupProps = {
  // TODO: maybe not all should have detailScaleMultiplier (e.g. count takeoff is not affected by scale)
  detailScaleMultiplier?: number;
  workspaceId?: string;
};

export interface AnnotationGroupUser {
  id: string;
  name: string;
}

type _AnnotationGroupWith<T, K extends string> = T extends { [Key in K]?: any } ? T : never;
export type AnnotationGroupWith<TKey extends string> = _AnnotationGroupWith<AnnotationGroup, TKey>;

type _AnnotationGroupOf<TAnnotationGroup extends AnnotationGroup, TAnnotation extends Annotation> =
  TAnnotationGroup extends CommonAnnotationGroupProps<infer TGroupAnnotation>
    ? TAnnotation extends TGroupAnnotation
      ? TAnnotationGroup
      : never
    : never;
/** Narrows down to AnnotationGroup that includes annotations with the specified type. */
export type AnnotationGroupOf<TAnnotation extends Annotation> = _AnnotationGroupOf<AnnotationGroup, TAnnotation>;
