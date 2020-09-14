import { Observable } from "rxjs";
import { PhysicalDrawing } from "@hcworkspace/data-models/estimate-models";
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';


export abstract class StateService {
    abstract featureFlags$: Observable<any>
    abstract accessToken$: Observable<string>;
    abstract selectedEstimateLoaded$: Observable<boolean>;
    abstract selectedEstimateId$: Observable<string>;
    abstract selectedEstimate$: Observable<Estimate>;
    abstract isSelectedEstimateImperial$: Observable<boolean>;
    abstract physicalDrawings$: Observable<PhysicalDrawing[]>;
    abstract selectedPhysicalDrawing$: Observable<PhysicalDrawing>;
    abstract selectedPhysicalDrawingId$: Observable<string>;
    abstract hideSystems$: Observable<boolean>;
    abstract clearSession();
    abstract canDeleteDrawing(id: string): Observable<boolean>;
    abstract saveEstimate(estimate);
    abstract loadEstimate(id: string);
    abstract selectPhysicalDrawing(drawingId: string);
}
