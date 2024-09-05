import { Injectable, Injector, ProviderToken } from '@angular/core';
import { ArrowAnnotationTool } from './arrow-annotation.tool';
import { AutoCountTakeoffAnnotationTool } from './auto-count-takeoff-annotation.tool';
import { AutocountMissedSymbolsTool } from './autocount-missed-symbols.tool';
import { CircleAnnotationTool } from './circle-annotation.tool';
import { DimensionAnnotationTool } from './dimension-annotation.tool';
import { FreehandHighlighterAnnotationTool } from './freehand-highlighter-annotation.tool';
import { LengthTakeoffAnnotationTool } from './length-takeoff-annotation.tool';
import { LineHighlighterAnnotationTool } from './line-highlighter-annotation.tool';
import { LinkedViewAnnotationTool } from './linked-view-annotation.tool';
import { ManualCountTakeoffAnnotationTool } from './manual-count-takeoff-annotation.tool';
import { ManualDrawingAlignTool } from './manual-drawing-align.tool';
import { NoteAnnotationTool } from './note-annotation.tool';
import { PatternSearchTool } from './pattern-search.tool';
import { PolygonAnnotationTool } from './polygon-annotation.tool';
import { PolygonWorkspaceAnnotationTool } from './polygon-workspace-annotation.tool';
import { RectangleAnnotationTool } from './rectangle-annotation.tool';
import { RectangularWorkspaceAnnotationTool } from './rectangular-workspace-annotation.tool';
import { ScaleCalibrationTool } from './scale-calibration.tool';
import { AnnotationTool } from './tool.annotation';

@Injectable({
  providedIn: 'root',
})
export class CanvasToolsProvider {
  constructor(private injector: Injector) {}

  getForegroundCanvasTools(): AnnotationTool[] {
    return [
      // workspace annotations
      RectangularWorkspaceAnnotationTool,
      PolygonWorkspaceAnnotationTool,

      // takeoff annotations
      ManualCountTakeoffAnnotationTool,
      LengthTakeoffAnnotationTool,
      AutoCountTakeoffAnnotationTool,

      // not takeoff annotations
      PolygonAnnotationTool,
      RectangleAnnotationTool,
      CircleAnnotationTool,
      NoteAnnotationTool,
      ArrowAnnotationTool,
      LineHighlighterAnnotationTool,
      FreehandHighlighterAnnotationTool,
      DimensionAnnotationTool,
      LinkedViewAnnotationTool,

      // not annotations
      PatternSearchTool,
      AutocountMissedSymbolsTool,
      ManualDrawingAlignTool,
    ].map((tool: ProviderToken<AnnotationTool>) => {
      return this.injector.get(tool);
    });
  }

  getMainCanvasTools(): AnnotationTool[] {
    return [ScaleCalibrationTool].map((tool: ProviderToken<AnnotationTool>) => {
      return this.injector.get(tool);
    });
  }
}
