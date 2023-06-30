import { Observable } from 'rxjs';

export abstract class StateService {
  abstract accessToken$: Observable<string>;
  abstract selectedEstimateId$: Observable<string>;
  abstract userId$: Observable<string>;
}
