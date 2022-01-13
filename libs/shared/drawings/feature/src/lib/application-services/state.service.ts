import { Observable } from "rxjs";
import { PhysicalDrawing } from "@hcworkspace/data-models/estimate-models";
import { Estimate } from '@hcworkspace/shared/estimates/model';

export abstract class StateService {
    abstract lcFeatures$: Observable<boolean>;
    abstract enableMultiSelection$: Observable<boolean>;
    abstract enableReordering$: Observable<boolean>;
    abstract enableNewDrawingList$: Observable<boolean>;
    abstract userId$: Observable<string>;
    abstract accessToken$: Observable<string>;
    abstract selectedEstimateId$: Observable<string>;
    abstract drawingsConvertURI: string;
    abstract featureFlags$: Observable<any>;
    abstract featureServerlessConversion$: Observable<boolean>;
    abstract selectedEstimateLoaded$: Observable<boolean>;
    abstract selectedEstimate$: Observable<Estimate>;
    abstract isSelectedEstimateImperial$: Observable<boolean>;
    abstract physicalDrawings$: Observable<PhysicalDrawing[]>;
    abstract selectedPhysicalDrawing$: Observable<PhysicalDrawing>;
    abstract selectedPhysicalDrawingId$: Observable<string>;
    abstract isometricScale$: Observable<boolean>;
    abstract isMetric$: Observable<boolean>;
    abstract useTrimbleConversionService$: Observable<boolean>
    abstract enableDetachedWindows$: Observable<boolean>;

    abstract updateAnnotationsScale(drawingId: string, scaleMultiplier: number);
    abstract updateEstimateItemsScale(drawingId: string, scaleMultiplierRatio: number);
    abstract clearSession();
    abstract clearToken();
    abstract canDeleteDrawing(id: string): Observable<boolean>;
    abstract saveEstimate(estimate);
    abstract loadEstimate(id: string);
    abstract selectPhysicalDrawing(drawingId: string);
}

