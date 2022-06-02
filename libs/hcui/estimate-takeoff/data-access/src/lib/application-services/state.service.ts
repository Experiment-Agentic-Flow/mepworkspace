import { Observable } from 'rxjs';

export abstract class StateService {
  abstract isLengthCountAssembliesEnabled$: Observable<boolean>;
  abstract selectedEstimateId$: Observable<string>;
}
