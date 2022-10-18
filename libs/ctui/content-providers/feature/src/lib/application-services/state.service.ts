import { Observable } from "rxjs";

export abstract class StateService {
  abstract isSplitPriceLaborEnabled$: Observable<boolean>;
}
