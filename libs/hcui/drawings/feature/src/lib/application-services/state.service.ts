import { Observable } from "rxjs";
import { PhysicalDrawing } from "@hcworkspace/data-models/estimate-models";
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';

export abstract class StateService {
    abstract userId$: Observable<string>;
    abstract featureFlags$: Observable<any>;
    abstract featureScheduleItems$: Observable<boolean>;
    abstract featureServerlessConversion$: Observable<boolean>;
    abstract accessToken$: Observable<string>;
    abstract selectedEstimateLoaded$: Observable<boolean>;
    abstract selectedEstimateId$: Observable<string>;
    abstract selectedEstimate$: Observable<Estimate>;
    abstract isSelectedEstimateImperial$: Observable<boolean>;
    abstract physicalDrawings$: Observable<PhysicalDrawing[]>;
    abstract selectedPhysicalDrawing$: Observable<PhysicalDrawing>;
    abstract selectedPhysicalDrawingId$: Observable<string>;
    abstract featureNewApplicationNavigation$: Observable<boolean>;
    abstract featureNewEstimates$: Observable<boolean>;
    abstract enableNewDrawingList$: Observable<boolean>;

    abstract clearSession();
    abstract clearToken();
    abstract canDeleteDrawing(id: string): Observable<boolean>;
    abstract saveEstimate(estimate, featureScheduleItems, isNewEstimatesFeatureEnabled);
    abstract loadEstimate(id: string);
    abstract selectPhysicalDrawing(drawingId: string);
}
