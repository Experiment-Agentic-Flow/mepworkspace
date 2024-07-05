import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { Count, MatchSelection, SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing, DrawingOverlay, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { Estimate, SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import {
  CanvasSettings,
  KeyboardShortcuts,
  PolarSettings,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { CanvasStyle } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract selectedSubJob$: Observable<SubJob>;
  abstract allLayers$: Observable<LayerNode[]>;
  abstract selectedEstimateId$: Observable<string>;
  abstract userName$: Observable<string>;
  abstract userId$: Observable<string>;
  abstract currentDrawingScale$: Observable<any>;
  abstract canvasSettings$: Observable<CanvasSettings>;
  abstract currentAdderOrElevationValue$: Observable<number>;
  abstract selectedEstimate$: Observable<Estimate>;
  abstract activeDrawingScale$: Observable<Scale>;

  abstract updateCurrentAdderOrElevationValue(currentAdderOrElevationValue?: number);
  abstract selectDrawing(drawingId: any): any
  abstract setScaleOnDrawing(scale, activeDrawing): void;
  abstract saveCalibratedDrawingScale(calibratedScale: Scale);
  abstract updateSelectedMatches(matchSelections: MatchSelection[]);
  abstract canDeleteLinkedAnnotations();

}