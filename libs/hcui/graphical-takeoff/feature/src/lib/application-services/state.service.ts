import { Observable } from "rxjs";
import { PhysicalDrawing } from "@hcworkspace/data-models/estimate-models";

export abstract class StateService {
    abstract selectedEstimateId$: Observable<string>;
}
