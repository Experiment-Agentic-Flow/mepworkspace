import { Observable } from "rxjs";

export abstract class StateService {
  selectedEstimateId$: Observable<string>;
  isUkLicense$: Observable<boolean>;
}