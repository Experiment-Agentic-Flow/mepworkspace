import { Scale } from "@hcworkspace/data-models/estimate-models";
import { CanvasSettings } from '@hcworkspace/shared/user-settings/model';
import { Drawing } from "@hcworkspace/shared/drawings/data-access";
import { FeatureToggleData } from "@hcworkspace/shared/feature-flags/model";
import { LayerNode } from "@hcworkspace/shared/layers/data-access";
import { Observable } from "rxjs";

export abstract class StateService {
    abstract lcFeatures$: Observable<boolean>;
    abstract allDrawings$: Observable<Drawing[]>;
    abstract allScales$: Observable<Scale[]>;
    abstract allLayers$: Observable<LayerNode[]>;
    abstract allNewScales$: Observable<Scale[]>;
    abstract allCalibratedScales$: Observable<Scale[]>;
    abstract selectedDrawing$: Observable<Drawing>;
    abstract convertingDrawings$: Observable<Partial<Drawing>[]>;
    abstract drawingsConvertURI: string;
    abstract accessToken$: Observable<string>;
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

    abstract clearSession();
    abstract convertDrawing(convertId: string, filename: string, estimateId, userId: string);
    abstract canDeleteDrawing(id: string): Observable<boolean>;
    abstract deleteDrawing(drawingId: string);
    abstract selectDrawing(drawing: any): any;
    abstract loadAllScales();
    abstract setScaleOnDrawing(scale, activeDrawing): void;
    abstract saveCalibratedDrawingScale(calibratedScale: Scale);
    abstract setActiveStyle(styleId: string);
    abstract setActiveLayer(layerId: string);
    abstract setSelectedSearchId(searchId:string);    
    abstract changeSearchMatchSelection(searchId: string, className: string, isSelected: boolean);
}
