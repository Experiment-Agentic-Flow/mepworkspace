import { Observable } from 'rxjs';

export abstract class StateService {
  abstract selectedEstimateId$: Observable<string>;
  abstract isometricScale$: Observable<boolean>;
  abstract enableNewScales$: Observable<boolean>;
  abstract enableAutoCount$: Observable<boolean>;
}
