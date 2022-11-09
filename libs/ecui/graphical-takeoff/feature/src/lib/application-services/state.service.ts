import { MEPEstimateDto } from "@hcworkspace/ecui/shared/estimates/data-access";
import { EstimateItem } from "@hcworkspace/ecui/shared/estimates/feature";
import { Observable } from "rxjs";

export abstract class StateService {
  abstract cancelCurrentTakeoff();
  abstract selectedEstimateItem$: Observable<EstimateItem>;
  abstract emptyEstimateItemSelected$: Observable<boolean>;
  abstract selectedEstimate$: Observable<MEPEstimateDto>;
}
