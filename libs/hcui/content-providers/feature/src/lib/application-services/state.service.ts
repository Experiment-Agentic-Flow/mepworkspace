import { Observable } from "rxjs";

export abstract class StateService {
  isUkLicense$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;
  selectedEstimate$: Observable<any>;
}