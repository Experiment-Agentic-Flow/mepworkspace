import { Observable } from 'rxjs';

export abstract class StateService {
  abstract userId$: Observable<string>;
  abstract selectedEstimateId$: Observable<string>;
}
