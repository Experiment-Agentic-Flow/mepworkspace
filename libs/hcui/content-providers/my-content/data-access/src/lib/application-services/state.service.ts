import { Estimate } from "@hcworkspace/hcui/estimates/data-access";
import { Observable } from "rxjs";

export abstract class StateService {
  selectedEstimate$: Observable<Estimate>;
}