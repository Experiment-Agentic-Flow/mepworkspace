import { EstimateItem } from "@hcworkspace/ecui/shared/estimates/feature";
import { Observable } from "rxjs";

export abstract class StateService {
  abstract cancelCurrentTakeoff();
  abstract selectedEstimateItem$: Observable<EstimateItem>;
}
