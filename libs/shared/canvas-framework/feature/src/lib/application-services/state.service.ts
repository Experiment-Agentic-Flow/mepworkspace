import { CanvasStyle } from '@hcworkspace/shared/canvas-framework/model';
import {
  CanvasSettings,
  KeyboardShortcuts,
  PolarSettings,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { Drawing, Legend } from '@hcworkspace/shared/estimating/drawings/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract enableCopyPasteAnnotations$: Observable<boolean>;

  abstract enableMergeSplitAnnotations$: Observable<boolean>;

  abstract enableDimensionTool$: Observable<boolean>;

  abstract enableArrowTool$: Observable<boolean>;

  abstract enableDrawingCompare$: Observable<boolean>;

  abstract enableHighlighterTool$: Observable<boolean>;

  abstract enableRectangularWorkspaceTool$: Observable<boolean>;

  abstract enablePolygonWorkspaceTool$: Observable<boolean>;

  abstract enableManualCountTool$: Observable<boolean>;

  abstract enableLengthTool$: Observable<boolean>;

  abstract enableAutoCountTool$: Observable<boolean>;

  abstract enableAreaTool$: Observable<boolean>;

  abstract enableStyles$: Observable<boolean>;

  abstract enableLayers$: Observable<boolean>;

  abstract polarSettings$: Observable<PolarSettings>;

  abstract enableLegend$: Observable<boolean>;

  abstract enablePolarModeTool$: Observable<boolean>;

  abstract selectedOrDefaultStyle$: Observable<CanvasStyle>;

  abstract enableAddersElevation$: Observable<boolean>;

  abstract enableMultiPageRuns$: Observable<boolean>;

  abstract canvasSettings$: Observable<CanvasSettings>;

  abstract keyboardShortcuts$: Observable<KeyboardShortcuts>;

  abstract showSegmentLength$: Observable<boolean>;
  abstract showVerticalLength$: Observable<string>;
  abstract showPointText$: Observable<string>;
  abstract selectedDrawing$: Observable<Drawing>;
  abstract enableDebugTool$: Observable<boolean>;
  abstract enableManualLinkedCountTool$: Observable<boolean>;
  abstract enableManualLinkedLengthTool$: Observable<boolean>;
  abstract enableLinkedViewTool$: Observable<boolean>;
  abstract enableDetachedWindowSelect$: Observable<boolean>;
  abstract featureMeasurementSummary$: Observable<boolean>;
  abstract enableRenderPDFOnCanvas$: Observable<boolean>;

  abstract saveLegend(drawingId: string, legend: Legend): void;
  abstract selectNextDrawing(): void;
  abstract selectPreviousDrawing(): void;
  abstract selectPreviouslySelectedDrawing(): void;
  abstract selectNextSelectedDrawing(): void;
  abstract linkAnnotationGroup(groupId: string, takeoffId: string): void;
}
