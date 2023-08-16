import { Observable } from 'rxjs';

export abstract class StateService {
  abstract selectedEstimateId$: Observable<string>;
  abstract selectedProjectId$: Observable<string>;
  abstract customerId$: Observable<string>;
  abstract userId$: Observable<string>;
}
