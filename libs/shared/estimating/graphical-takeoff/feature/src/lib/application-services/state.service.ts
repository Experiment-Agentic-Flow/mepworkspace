import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { Count, MatchSelection, SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Estimate, SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import { CanvasSettings } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract activeDrawingScale$: Observable<Scale>;
  abstract activeDrawingSearches$: Observable<SearchResult[]>;
  abstract allDrawings$: Observable<Drawing[]>;
  abstract allLayers$: Observable<LayerNode[]>;
  abstract allScales$: Observable<Scale[]>;
  abstract canDeleteLinkedAnnotations();
  abstract canvasSettings$: Observable<CanvasSettings>;
  abstract currentAdderOrElevationValue$: Observable<number>;
  abstract currentDrawingScale$: Observable<any>;
  abstract drawingsListFilterText$: Observable<string>;
  abstract enableAddersElevation$: Observable<boolean>;
  abstract enableDetachedWindows$: Observable<boolean>;
  abstract enableDetachedWindowSelect$: Observable<boolean>;
  abstract featureSaveOverlays$: Observable<boolean>;
  abstract isCountedUpdated$: Observable<boolean>;
  abstract loadAllScales();
  abstract saveCalibratedDrawingScale(calibratedScale: Scale);
  abstract selectDrawing(drawingId: any): any;
  abstract selectedDrawing$: Observable<Drawing>;
  abstract selectedEstimate$: Observable<Estimate>;
  abstract selectedEstimateId$: Observable<string>;
  abstract selectedSearchId$: Observable<string>;
  abstract selectedSubJob$: Observable<SubJob>;
  abstract setDrawingsListFilterText(filteredText: string);
  abstract setScaleOnDrawing(scale, activeDrawing): void;
  abstract setSelectedSearchId(searchId: string);
  abstract updateCounts(drawingUrl: string, counts: Count[]);
  abstract updateCurrentAdderOrElevationValue(currentAdderOrElevationValue?: number);
  abstract updateSelectedMatches(matchSelections: MatchSelection[]);
}
