import { Injectable, Injector, ProviderToken } from '@angular/core';
import { ArrowAnnotationToolHandler } from './arrow-annotation.tool-handler';
import { AutoCountTakeoffAnnotationToolHandler } from './auto-count-takeoff-annotation.tool-handler';
import { AutocountMissedSymbolsToolHandler } from './autocount-missed-symbols.tool-handler';
import { AvoidanceAreaAnnotationToolHandler } from './avoidance-area-annotation.tool-handler';
import { CircleAnnotationToolHandler } from './circle-annotation.tool-handler';
import { DimensionAnnotationToolHandler } from './dimension-annotation.tool-handler';
import { FreehandHighlighterAnnotationToolHandler } from './freehand-highlighter-annotation.tool-handler';
import { LengthTakeoffAnnotationToolHandler } from './length-takeoff-annotation.tool-handler';
import { LineHighlighterAnnotationToolHandler } from './line-highlighter-annotation.tool-handler';
import { LinkedViewAnnotationToolHandler } from './linked-view-annotation.tool-handler';
import { ManualCountTakeoffAnnotationToolHandler } from './manual-count-takeoff-annotation.tool-handler';
import { ManualDrawingAlignToolHandler } from './manual-drawing-align.tool-handler';
import { NoteAnnotationToolHandler } from './note-annotation.tool-handler';
import { PathwayAnnotationToolHandler } from './pathway-annotation.tool-handler';
import { PatternSearchToolHandler } from './pattern-search.tool-handler';
import { PenToolHandler } from './pen-annotation.tool-handler';
import { PolygonAnnotationToolHandler } from './polygon-annotation.tool-handler';
import { PolygonWorkspaceAnnotationToolHandler } from './polygon-workspace-annotation.tool-handler';
import { RectangleAnnotationToolHandler } from './rectangle-annotation.tool-handler';
import { RectangularWorkspaceAnnotationToolHandler } from './rectangular-workspace-annotation.tool-handler';
import { ScaleCalibrationToolHandler } from './scale-calibration.tool-handler';
import { SelectionRectangleToolHandler } from './selection-rectangle.tool-handler';
import { CanvasToolHandler } from './tool.handler';

@Injectable({
  providedIn: 'root',
})
export class CanvasToolHandlersProvider {
  constructor(private injector: Injector) {}

  getForegroundCanvasToolHandlers(): CanvasToolHandler[] {
    return [
      // workspace annotations
      RectangularWorkspaceAnnotationToolHandler,
      PolygonWorkspaceAnnotationToolHandler,

      // takeoff annotations
      ManualCountTakeoffAnnotationToolHandler,
      LengthTakeoffAnnotationToolHandler,
      AutoCountTakeoffAnnotationToolHandler,

      // not takeoff annotations
      PolygonAnnotationToolHandler,
      RectangleAnnotationToolHandler,
      CircleAnnotationToolHandler,
      NoteAnnotationToolHandler,
      ArrowAnnotationToolHandler,
      LineHighlighterAnnotationToolHandler,
      FreehandHighlighterAnnotationToolHandler,
      PenToolHandler,
      DimensionAnnotationToolHandler,
      LinkedViewAnnotationToolHandler,
      PathwayAnnotationToolHandler,
      AvoidanceAreaAnnotationToolHandler,

      // not annotations
      PatternSearchToolHandler,
      AutocountMissedSymbolsToolHandler,
      ManualDrawingAlignToolHandler,
      SelectionRectangleToolHandler,
    ].map((tool: ProviderToken<CanvasToolHandler>) => {
      return this.injector.get(tool);
    });
  }

  getMainCanvasToolHandlers(): CanvasToolHandler[] {
    return [ScaleCalibrationToolHandler].map((tool: ProviderToken<CanvasToolHandler>) => {
      return this.injector.get(tool);
    });
  }
}
