import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { Count, MatchSelection, SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { View } from '@hcworkspace/shared/estimating/drawing-views/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { CanvasSettings } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract allDrawings$: Observable<Drawing[]>;
  abstract allScales$: Observable<Scale[]>;
  abstract allLayers$: Observable<LayerNode[]>;
  abstract allNewScales$: Observable<Scale[]>;
  abstract allCalibratedScales$: Observable<Scale[]>;
  abstract selectedDrawing$: Observable<Drawing>;
  abstract selectedEstimateId$: Observable<string>;
  abstract selectedEstimate$: Observable<Estimate>;
  abstract userId$: Observable<string>;
  abstract featureFlagData$: Observable<FeatureToggleData>;
  abstract activeDrawingScale$: Observable<Scale>;
  abstract currentDrawingScale$: Observable<any>;
  abstract enableAddersElevation$: Observable<boolean>;
  abstract featureSaveOverlays$: Observable<boolean>;
  abstract canvasSettings$: Observable<CanvasSettings>;
  abstract selectedSearchId$: Observable<string>;
  abstract isMetric$: Observable<boolean>;
  abstract activeDrawingSearches$: Observable<SearchResult[]>;
  abstract isCountedUpdated$: Observable<boolean>;
  abstract isCurrentDrawingScaleIsometric$: Observable<boolean>;
  abstract showFlyoutForCurrentRun$: Observable<boolean>;
  abstract currentAdderOrElevationValue$: Observable<number>;
  abstract drawingsListFilterText$: Observable<string>;

  abstract handleDebugMessage(message: { action: string; actionParams: any }): void;
  abstract selectDrawing(drawingId: any): any;
  abstract loadAllScales();
  abstract setScaleOnDrawing(scale, activeDrawing): void;
  abstract saveCalibratedDrawingScale(calibratedScale: Scale);
  abstract setSelectedSearchId(searchId: string);
  abstract updateSelectedMatches(matchSelections: MatchSelection[]);
  abstract updateCounts(drawingUrl: string, counts: Count[]);
  abstract canDeleteLinkedAnnotations();
  abstract createLinkedView(openingLink: View, closingLink: View);
  abstract loadViewsForEstimate(estimateId);
  abstract getDrawingsForEstimate(estimateId: string);
  abstract updateCurrentAdderOrElevationValue(currentAdderOrElevationValue?: number);
}
