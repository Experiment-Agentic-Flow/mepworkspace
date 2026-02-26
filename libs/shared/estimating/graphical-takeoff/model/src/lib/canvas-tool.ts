import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { ScaleType, UnitOfMeasure } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { LinkedViewStep } from '@hcworkspace/shared/estimating/drawing-views/model';
import { CanvasToolSource } from './canvas-tool-source';
import { MiscFabricGroupType } from './fabric-objects/fabric.group-type';

// workspace annotations
export type RectangularWorkspaceAnnotationTool = { name: AnnotationGroupType.rectangularWorkspace };
export type PolygonWorkspaceAnnotationTool = { name: AnnotationGroupType.polygonWorkspace };

// takeoff annotations
export type LengthTakeoffAnnotationTool = {
  name: AnnotationGroupType.lengthTakeoff;

  /**
   * The group id of the length takeoff group to add to.
   * Value is `undefined` or not set when creating a new group (not adding to a run).
   */
  addToGroupId?: string;

  /**
   * EXPERIMENTAL - adding branches to a run.
   */
  additionStartId?: string;
};

export type ManualCountTakeoffAnnotationTool = {
  name: AnnotationGroupType.manualCountTakeoff;

  /**
   * The group id of the manual count takeoff group to add to.
   * Value is `undefined` or not set when creating a new group (not adding to a run).
   */
  addToGroupId?: string;
};

export type AutoCountTakeoffAnnotationTool = {
  name: AnnotationGroupType.autoCountTakeoff;

  /**
   * The group id of the auto count takeoff group to add to.
   *
   * @note This is required because the tool is only used for adding to a run. New groups are created without a canvas
   * tool.
   */
  addToGroupId: string;
};

export type AreaTakeoffAnnotationTool = {
  name: AnnotationGroupType.areaTakeoff;
};

// not takeoff annotations
export type PolygonAnnotationTool = { name: AnnotationGroupType.polygon };
export type RectangleAnnotationTool = { name: AnnotationGroupType.rectangle };
export type CircleAnnotationTool = { name: AnnotationGroupType.circle };
export type NoteAnnotationTool = { name: AnnotationGroupType.note };
export type ArrowAnnotationTool = { name: AnnotationGroupType.arrow };
export type LineHighlighterAnnotationTool = { name: AnnotationGroupType.lineHighlighter };
export type FreehandHighlighterAnnotationTool = { name: AnnotationGroupType.freehandHighlighter };
export type PenAnnotationTool = { name: AnnotationGroupType.pen };
export type DimensionAnnotationTool = { name: AnnotationGroupType.dimension };
export type LinkedViewAnnotationTool = {
  name: AnnotationGroupType.linkedView;
  paused: boolean;
  currentStep: LinkedViewStep;
};
export type ImageAnnotationTool = { name: AnnotationGroupType.image };
export type PathwayAnnotationTool = {
  name: AnnotationGroupType.pathway;
  /**
   * The group id of the pathway annotation group to add to.
   * Value is `undefined` or not set when creating a new group (not adding to a run).
   */
  addToGroupId?: string;

  additionStartId?: string;
};
export type AvoidanceAreaAnnotationTool = { name: AnnotationGroupType.avoidanceArea };

// not annotations
export const patternSearchToolName = 'patternSearch';
export type PatternSearchTool = { name: typeof patternSearchToolName } & (
  | { source: CanvasToolSource.autoCountSearch; secondarySearchArea: SecondarySearchArea }
  | { source: CanvasToolSource.autoRenameDrawing }
  | { source: CanvasToolSource.customSymbolPoint }
  | { source: CanvasToolSource.aiSymbolRequest }
);
export type AutocountMissedSymbolsTool = { name: MiscFabricGroupType.autocountMissedSymbol };
export type ManualDrawingAlignTool = {
  name: MiscFabricGroupType.manualDrawingAlign;
  points: { x: number; y: number }[];
};
export type SelectionRectangleTool = { name: MiscFabricGroupType.selectionRectangle };

export const scaleCalibrationToolName = 'scaleCalibration';
export type PendingCalibration =
  | undefined
  | {
      drawingId: string;
      scale: PendingCalibrationScale;
    }
  | PendingWorkspaceCalibration;
export type PendingWorkspaceCalibration = {
  scale: PendingCalibrationScale;
  saveCallback: (detailScale?: any) => void;
  cancelCallback: () => void;
};
export type PendingCalibrationScale = {
  screenLength: number;
  screenUoM: UnitOfMeasure;
  drawingLength: number;
  drawingUoM: UnitOfMeasure;
  scaleType: ScaleType;
};
export type ScaleCalibrationTool = { name: typeof scaleCalibrationToolName; pendingCalibration: PendingCalibration };

export type CanvasTool =
  // workspace annotations
  | RectangularWorkspaceAnnotationTool
  | PolygonWorkspaceAnnotationTool
  // takeoff annotations
  | ManualCountTakeoffAnnotationTool
  | LengthTakeoffAnnotationTool
  | AutoCountTakeoffAnnotationTool
  | AreaTakeoffAnnotationTool
  // not takeoff annotations
  | PolygonAnnotationTool
  | RectangleAnnotationTool
  | CircleAnnotationTool
  | NoteAnnotationTool
  | ArrowAnnotationTool
  | LineHighlighterAnnotationTool
  | FreehandHighlighterAnnotationTool
  | PenAnnotationTool
  | DimensionAnnotationTool
  | LinkedViewAnnotationTool
  | ImageAnnotationTool
  | PathwayAnnotationTool
  | AvoidanceAreaAnnotationTool
  // not annotations
  | PatternSearchTool
  | AutocountMissedSymbolsTool
  | ManualDrawingAlignTool
  | SelectionRectangleTool
  // other
  | ScaleCalibrationTool;
