import { Observable } from "rxjs";

export abstract class StateService {
  abstract isUkLicense$: Observable<boolean>;
  abstract isEUContent$: Observable<boolean>;
  abstract isCHLicense$: Observable<boolean>;
  abstract selectedEstimates$: Observable<any>;
}

