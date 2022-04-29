import { Scale } from "@hcworkspace/data-models/estimate-models";
import { CanvasSettings, KeyboardShortcuts } from '@hcworkspace/shared/user-settings/model';
import { Drawing } from "@hcworkspace/shared/drawings/model";
import { FeatureToggleData } from "@hcworkspace/shared/feature-flags/model";
import { LayerNode } from "@hcworkspace/shared/layers/data-access";
import { Observable } from "rxjs";
import { Count, SearchResult, SelectedMatch } from "@hcworkspace/shared/autocount/model";
import { View } from "@hcworkspace/shared/views/model";

export abstract class StateService {
    abstract allDrawings$: Observable<Drawing[]>;
    abstract allScales$: Observable<Scale[]>;
    abstract allLayers$: Observable<LayerNode[]>;
    abstract allNewScales$: Observable<Scale[]>;
    abstract allCalibratedScales$: Observable<Scale[]>;
    abstract selectedDrawing$: Observable<Drawing>;
    abstract selectedEstimateId$: Observable<string>;
    abstract userId$: Observable<string>;
    abstract featureFlagData$: Observable<FeatureToggleData>;
    abstract activeDrawingScale$: Observable<Scale>;
    abstract currentDrawingScale$:Observable<any>;
    abstract enableAddersElevation$: Observable<boolean>;
    abstract enableUnlinkedFeature$ : Observable<boolean>;
    abstract featureAnnotationProperties$: Observable<boolean>;
    abstract featureLayers$: Observable<boolean>;
    abstract featureStyles$: Observable<boolean>;
    abstract activeStyleId$: Observable<string>;
    abstract canvasSettings$: Observable<CanvasSettings>;
    abstract activeLayerId$: Observable<string>;
    abstract selectedOrDefaultStyle$: Observable<any>;
    abstract selectedSearchId$: Observable<string>;
    abstract isometricScale$: Observable<boolean>;
    abstract isMetric$: Observable<boolean>;
    abstract activeDrawingSearches$: Observable<SearchResult[]>;
    abstract isCountedUpdated$: Observable<boolean>;
    abstract isCurrentDrawingScaleIsometric$: Observable<boolean>;
    abstract keyboardShortcuts$: Observable<KeyboardShortcuts>;
    abstract isDrawingsLoaded$: Observable<boolean>;
    abstract linkedViewsForDrawing$: Observable<View[]>;
    abstract linkedViewsLoaded$: Observable<boolean>;
    abstract allViews$: Observable<View[]>;


    abstract handleDebugMessage(message: { action: string; actionParams: any }): void;
    abstract selectDrawing(drawingId: any): any;
    abstract loadAllScales();
    abstract setScaleOnDrawing(scale, activeDrawing): void;
    abstract saveCalibratedDrawingScale(calibratedScale: Scale);
    abstract setActiveStyle(styleId: string);
    abstract setActiveLayer(layerId: string);
    abstract setSelectedSearchId(searchId:string);
    abstract updateSelectedMatches(selectedMatches: SelectedMatch[]);
    abstract updateCounts(drawingUrl: string, counts: Count[]);
    abstract swapDrawings(orginalDrawingId, revisedDrawingId, originalDrawingNewName, revisedDrawingMatrix);
    abstract canDeleteLinkedAnnotations();
    abstract createLinkedView(openingLink: View, closingLink: View);
    abstract loadViewsForEstimate(estimateId);
    abstract getDrawingsForEstimate(estimateId: string);
}
