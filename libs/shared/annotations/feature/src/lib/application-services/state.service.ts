import { Drawing, Scale } from "@hcworkspace/shared/drawings/data-access";
import { Observable } from "rxjs";
import { FeatureToggleData } from "@hcworkspace/data-models/estimate-models";

export abstract class StateService {
    abstract lcFeatures$: Observable<boolean>;
    abstract allDrawings$: Observable<Drawing[]>;
    abstract allScales$: Observable<Scale[]>;
    abstract selectedDrawing$: any;
    abstract convertingDrawings$: Observable<Drawing[]>;
    abstract drawingsConvertURI: string;
    abstract accessToken$: Observable<string>;
    abstract selectedEstimateId$: Observable<string>;
    abstract userId$: Observable<string>;
    abstract featureFlagData$: Observable<FeatureToggleData>;
    abstract activeDrawingScale$: Observable<Scale>;
    abstract currentDrawingScale$:Observable<any>;
    abstract featureNewApplicationNavigation$:Observable<boolean>;
    abstract clearSession();
    abstract convertDrawing(convertId: string, filename: string, estimateId, userId: string);
    abstract canDeleteDrawing(id: string): Observable<boolean>;
    abstract deleteDrawing(drawingId: string);
    abstract selectDrawing(drawing: any): any;
    abstract loadAllScales();
    abstract setScaleOnDrawing(scale, activeDrawing): void;
    abstract saveCalibratedDrawingScale(calibratedScale: Scale);
    //abstract editDrawingScale(drawingId: string, newScale: Scale, oldScaleId: string);
}