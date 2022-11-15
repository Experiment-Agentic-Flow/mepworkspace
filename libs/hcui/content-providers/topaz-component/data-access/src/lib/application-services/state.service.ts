import { Observable } from "rxjs";

export abstract class StateService {
  abstract isFeatureSplitPriceLaborUnitEnabled$: Observable<boolean>;
}
