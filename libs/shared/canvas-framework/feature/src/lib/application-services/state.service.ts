import { CanvasSettings, CanvasStyleProperties, PolarSettings } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract lcFeatures$: Observable<boolean>;
  abstract enableCopyPasteAnnotations$: Observable<boolean>;
  abstract enableMergeSplitAnnotations$: Observable<boolean>;
  abstract enableDimensionTool$: Observable<boolean>;
  abstract enableHighlighterTool$: Observable<boolean>;
  abstract enableRectangularWorkspaceTool$: Observable<boolean>;
  abstract enablePolygonWorkspaceTool$: Observable<boolean>;
  abstract enableManualCountTool$: Observable<boolean>;
  abstract enableLengthTool$: Observable<boolean>;
  abstract enableAutoCountTool$: Observable<boolean>;
  abstract enableStyles$: Observable<boolean>;
  abstract enableLayers$: Observable<boolean>;
  abstract polarSettings$: Observable<PolarSettings>;
  abstract enablePolarModeTool$: Observable<boolean>;
  abstract selectedOrDefaultStyle$: Observable<CanvasStyleProperties>;
  abstract enableAddersElevation$: Observable<boolean>;
  abstract enableInsertPoint$: Observable<boolean>;
  abstract canvasSettings$: Observable<CanvasSettings>;
}
