import { Observable } from 'rxjs';

export abstract class StateService {
  abstract isPriceLaborSplitEnabled$: Observable<boolean>;
  abstract selectedEstimateId$: Observable<string>;
  abstract accessToken$: Observable<string>;
}
