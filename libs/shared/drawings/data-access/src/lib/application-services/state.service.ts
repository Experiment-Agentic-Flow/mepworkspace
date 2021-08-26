import { Observable } from 'rxjs';

export abstract class StateService {
  selectedEstimateId$: Observable<string>;
  isometricScale$: Observable<boolean>;
  enableNewScales$: Observable<boolean>;
}
