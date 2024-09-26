import { Injectable, Injector, ProviderToken } from '@angular/core';
import { ArrowAnnotationToolHandler } from './arrow-annotation.tool';
import { AutoCountTakeoffAnnotationToolHandler } from './auto-count-takeoff-annotation.tool';
import { AutocountMissedSymbolsToolHandler } from './autocount-missed-symbols.tool';
import { CircleAnnotationToolHandler } from './circle-annotation.tool';
import { DimensionAnnotationToolHandler } from './dimension-annotation.tool';
import { FreehandHighlighterAnnotationToolHandler } from './freehand-highlighter-annotation.tool';
import { LengthTakeoffAnnotationToolHandler } from './length-takeoff-annotation.tool';
import { LineHighlighterAnnotationToolHandler } from './line-highlighter-annotation.tool';
import { LinkedViewAnnotationToolHandler } from './linked-view-annotation.tool';
import { ManualCountTakeoffAnnotationToolHandler } from './manual-count-takeoff-annotation.tool';
import { ManualDrawingAlignToolHandler } from './manual-drawing-align.tool';
import { NoteAnnotationToolHandler } from './note-annotation.tool';
import { PatternSearchToolHandler } from './pattern-search.tool';
import { PolygonAnnotationToolHandler } from './polygon-annotation.tool';
import { PolygonWorkspaceAnnotationToolHandler } from './polygon-workspace-annotation.tool';
import { RectangleAnnotationToolHandler } from './rectangle-annotation.tool';
import { RectangularWorkspaceAnnotationToolHandler } from './rectangular-workspace-annotation.tool';
import { ScaleCalibrationToolHandler } from './scale-calibration.tool';
import { CanvasToolHandler } from './tool.annotation';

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
      DimensionAnnotationToolHandler,
      LinkedViewAnnotationToolHandler,

      // not annotations
      PatternSearchToolHandler,
      AutocountMissedSymbolsToolHandler,
      ManualDrawingAlignToolHandler,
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
